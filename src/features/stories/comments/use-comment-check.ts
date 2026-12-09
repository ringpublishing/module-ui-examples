// A hook of Ring Agents, run from the module: https://developer.ringpublishing.com/howto/build-a-module/use-ring-agents.html
import { useEffect, useRef, useState } from 'react';
import type { StoryNote } from '../shared/types.js';

export const HOOK = 'check-comment';

// The hook's result. Ring Agents has checked it against the hook's output schema, so the view parses no text.
export interface CommentCheck {
    reason: string;
    // The comment rewritten, when the verdict is `needs_work`.
    suggestion?: string;
    verdict: 'needs_work' | 'ok';
}

export interface CommentCheckRun {
    check(storyTitle: string, comment: string, notes: StoryNote[]): Promise<void>;
    error?: string;
    isRunning: boolean;
    // Ring Agents has no such hook for the module: it is not set up there yet.
    missing: boolean;
    result?: CommentCheck;
    stop(): void;
}

export function useCommentCheck(): CommentCheckRun {
    const controller = useRef<AbortController | null>(null);
    const [result, setResult] = useState<CommentCheck>();
    const [isRunning, setIsRunning] = useState(false);
    const [error, setError] = useState<string>();
    const [missing, setMissing] = useState(false);

    const check = async (storyTitle: string, comment: string, notes: StoryNote[]): Promise<void> => {
        const current = new AbortController();
        const { signal } = current;

        controller.current = current;
        setIsRunning(true);
        setError(undefined);
        setMissing(false);
        setResult(undefined);

        try {
            // The values are all the agent gets, and they fit the hook's input schema. The prompt they go into and
            // the agent that answers belong to the hook, in Ring Agents: the module names neither.
            const run = await RingSDK.api.agents.runHook<CommentCheck>({
                hook: HOOK,
                signal,
                values: {
                    storyTitle,
                    comment,
                    existingComments: notes.map(({ system, text }) => ({ author: system.creator.name, createdAt: system.creationTime, text }))
                }
            });

            if (run.outcome === 'success' && run.result) {
                setResult(run.result);
            } else {
                // Cancelled in Ring Agents, or waiting for an approval of a tool this hook's agent does not have.
                setError(`The check ended without a verdict (${run.outcome}).`);
            }
        } catch (failure) {
            // A failed run rejects with its error. Stop rejects too, with the signal's reason, which is nothing to show.
            // 404: Ring Agents has no such hook for the module.
            if ((failure as { status?: unknown } | null)?.status === 404) {
                setMissing(true);
            } else if (!signal.aborted) {
                setError(failure instanceof Error ? failure.message : String(failure));
            }
        } finally {
            setIsRunning(false);
        }
    };

    // Aborting the signal cancels the run in Ring Agents, not only the request.
    const stop = (): void => controller.current?.abort();

    useEffect(() => (): void => controller.current?.abort(), []);

    return { check, error, isRunning, missing, result, stop };
}
