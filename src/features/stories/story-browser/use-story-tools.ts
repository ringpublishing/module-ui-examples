// The page's tools, registered in WebMCP while the Story Browser is open: Ring Chat's agent, and any other agent in
// the browser that speaks WebMCP, can read stories with them and set the filter of the list.
import type { WebMCP } from '@ringpublishing/ui-sdk-types';
import { useEffect, useMemo } from 'react';
import { useLazyGetStoriesQuery, useLazyGetStoryTextQuery } from '../shared/stories-api.js';
import type { PublicationStatus } from '../shared/types.js';

// What a tool answers with: an MCP result of one text.
interface ToolResult {
    content: { type: 'text'; text: string }[];
    isError?: boolean;
}

// A tool of the page, whose execute reads its arguments by name.
type PageTool = Omit<WebMCP.ModelContextTool, 'execute'> & {
    execute(args: Record<string, unknown>): Promise<ToolResult>;
};

const ALL_STATUSES = 'ALL';

const text = (value: unknown): ToolResult => ({
    content: [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value) }]
});

export function useStoryTools(
    publicationStatuses: PublicationStatus[],
    onPublicationFilterChange: (value: PublicationStatus | '') => void
): void {
    const [searchStories] = useLazyGetStoriesQuery();
    const [readStory] = useLazyGetStoryTextQuery();

    // The two reading tools answer with what the Content API returns, as it is: the agent reads the JSON.
    const tools = useMemo((): PageTool[] => [
        {
            name: 'search_stories',
            description: 'Finds stories by a phrase and, optionally, a publication status, and returns their ids, titles '
                + 'and statuses. The list on the page stays as it is.',
            inputSchema: {
                type: 'object',
                properties: {
                    phrase: { type: 'string', description: 'What the stories are about.' },
                    publicationStatus: { type: 'string', enum: publicationStatuses }
                },
                required: ['phrase']
            },
            annotations: { readOnlyHint: true },
            execute: async ({ phrase, publicationStatus }) => text(await searchStories({
                phrase: String(phrase),
                publicationFilter: publicationStatus as PublicationStatus | undefined
            }).unwrap())
        },
        {
            name: 'read_story',
            description: 'Returns the title, the leads and the text of a story, as blocks of headings and paragraphs.',
            inputSchema: {
                type: 'object',
                properties: { storyId: { type: 'string', description: 'The id of the story.' } },
                required: ['storyId']
            },
            annotations: { readOnlyHint: true },
            execute: async ({ storyId }) => text(await readStory(String(storyId)).unwrap() ?? `No story has the id ${String(storyId)}.`)
        },
        {
            name: 'filter_stories',
            description: 'Sets the publication status filter of the story list on the page.',
            inputSchema: {
                type: 'object',
                properties: {
                    publicationStatus: {
                        type: 'string',
                        enum: [ALL_STATUSES, ...publicationStatuses],
                        description: `The only status the list shows, or ${ALL_STATUSES} for stories of every status.`
                    }
                },
                required: ['publicationStatus']
            },
            execute: ({ publicationStatus }): Promise<ToolResult> => {
                const filter = publicationStatus === ALL_STATUSES ? '' : publicationStatuses.find(status => status === publicationStatus);

                if (filter === undefined) {
                    return Promise.resolve({ ...text(`"${String(publicationStatus)}" is not a publication status of the list.`), isError: true });
                }

                onPublicationFilterChange(filter);

                return Promise.resolve(text(filter ? `The list shows ${filter} stories.` : 'The list shows stories of every status.'));
            }
        }
    ], [onPublicationFilterChange, publicationStatuses, readStory, searchStories]);

    // Their schemas name the publication statuses, so they are registered once those are loaded. Aborting the signal
    // takes the tools back.
    useEffect(() => {
        if (publicationStatuses.length === 0) {
            return undefined;
        }

        const view = new AbortController();

        tools.forEach((tool) => {
            RingSDK.api.webMCP.registerTool(tool, { signal: view.signal }).catch((error: unknown) => {
                // A registration the view left before it finished rejects with the abort's reason, which is not a failure.
                if (!view.signal.aborted) {
                    console.error('The tool was not registered', error);
                }
            });
        });

        return (): void => view.abort();
    }, [publicationStatuses, tools]);
}
