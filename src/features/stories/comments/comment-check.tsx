import { Alert, Box, Button, Chip, type ChipProps, LinearProgress, Link, Paper, Stack, Typography, useTheme } from '@mui/material';
import { Bot, CircleStop } from 'lucide-react';
import { type ReactElement, useState } from 'react';
import type { StoryNote } from '../shared/types.js';
import { type CommentCheck, HOOK, useCommentCheck } from './use-comment-check.js';

interface CommentCheckerProps {
    comment: string;
    // Both are what the agent is given, so a check waits until they are loaded.
    notes?: StoryNote[];
    storyTitle?: string;
    onSuggestionUse: (suggestion: string) => void;
}

const SETUP = 'https://github.com/ringpublishing/module-ui-examples/blob/main/docs/ai-agent.md';

const VERDICTS: Record<CommentCheck['verdict'], Pick<ChipProps, 'color' | 'label'>> = {
    needs_work: { color: 'warning', label: 'Needs work' },
    ok: { color: 'success', label: 'OK' }
};

const CommentChecker = ({ comment, notes, onSuggestionUse, storyTitle }: CommentCheckerProps): ReactElement => {
    const { check, error, isRunning, missing, result: lastResult, stop } = useCommentCheck();
    const theme = useTheme();
    const [checkedComment, setCheckedComment] = useState('');
    // A result is for the comment as it was checked: once the editor changes the comment, it is not shown, so the
    // suggestion never replaces text the agent has not seen.
    const result = comment.trim() === checkedComment ? lastResult : undefined;
    const suggestion = result?.suggestion;

    const handleCheck = (): void => {
        if (storyTitle !== undefined && notes) {
            setCheckedComment(comment.trim());
            void check(storyTitle, comment.trim(), notes);
        }
    };

    return (
        <Paper variant="outlined" sx={{ p: 2 }}>
            <Stack spacing={2}>
                <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                    {/* What the agent does takes the theme's AI colour, so the editor tells it from the rest of the view. */}
                    <Bot color={theme.palette.ai.main} />
                    <Stack sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="subtitle2">Comment check</Typography>
                        <Typography variant="body2" color="text.secondary">
                            An agent says whether the comment fits the story and the comments it already has.
                        </Typography>
                    </Stack>
                    {/* One button in one place: Stop takes the place of Check while the agent works. */}
                    {isRunning
                        ? (
                            <Button
                                variant="outlined"
                                color="ai"
                                startIcon={<CircleStop />}
                                onClick={stop}
                                sx={{ flexShrink: 0 }}
                            >
                                Stop
                            </Button>
                        )
                        : (
                            <Button
                                variant="outlined"
                                color="ai"
                                disabled={storyTitle === undefined || !notes || !comment.trim()}
                                onClick={handleCheck}
                                sx={{ flexShrink: 0 }}
                            >
                                Check
                            </Button>
                        )}
                </Stack>
                {isRunning && <LinearProgress color="inherit" sx={{ color: 'ai.main' }} />}
                {error && <Alert severity="error">{error}</Alert>}
                {missing && (
                    <Alert severity="info">
                        Ring Agents has no hook
                        {' '}
                        <code>{HOOK}</code>
                        {' '}
                        for this module yet. Set it up in the Ring Agents panel, as
                        {' '}
                        <Link href={SETUP} target="_blank" rel="noopener">Ring Agents in the example</Link>
                        {' '}
                        describes.
                    </Alert>
                )}
                {result && (
                    <Stack spacing={1} sx={{ alignItems: 'flex-start' }}>
                        <Chip variant="tag" {...VERDICTS[result.verdict]} />
                        <Typography variant="body2">{result.reason}</Typography>
                        {suggestion && (
                            <>
                                <Box sx={{ alignSelf: 'stretch', background: theme.palette.gradients.ai.surface, borderRadius: 1, px: 2, py: 1 }}>
                                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{suggestion}</Typography>
                                </Box>
                                <Button size="small" color="ai" onClick={(): void => onSuggestionUse(suggestion)}>
                                    Use the suggestion
                                </Button>
                            </>
                        )}
                    </Stack>
                )}
            </Stack>
        </Paper>
    );
};

export default CommentChecker;
