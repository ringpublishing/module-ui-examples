import { CircularProgress, Stack, useTheme } from '@mui/material';
import { Detail, type DetailDescriptionItem } from '@ringpublishing/mui-components';
import { Bot, MessageSquare } from 'lucide-react';
import type { ReactElement } from 'react';
import { getStoryOpenAppPath } from '../../../../routes/routes.js';
import { useGetStoryDetailQuery } from '../../shared/stories-api.js';
import { useRingChatAvailable } from '../use-ring-chat-available.js';

interface StoryDetailProps {
    storyId: string | null;
    onClose: () => void;
}

const StoryDetail = ({ storyId, onClose }: StoryDetailProps): ReactElement => {
    const openComments = async (): Promise<void> => {
        if (!storyId) {
            return;
        }

        await RingSDK.api.apps.openApp({
            moduleCodeName: RingSDK.params.moduleCodeName,
            title: 'Comments',
            params: {
                path: getStoryOpenAppPath(storyId)
            },
            trackingEvent: { sourceViewName: 'storyBrowser', targetViewName: 'comments' }
        });
    };

    const { data: story = null, isFetching: loading } = useGetStoryDetailQuery(storyId ?? '', {
        skip: !storyId
    });
    const isRingChatAvailable = useRingChatAvailable();
    const theme = useTheme();

    // Asks Ring Chat about the story in the user's name: the chat opens and answers, and its agent reads the story
    // with the page's tool `read_story`.
    const askRingChat = async (): Promise<void> => {
        if (!story) {
            return;
        }

        try {
            await RingSDK.api.chat.appendMessage({
                text: `Summarize the story "${story.title}" (id ${story.id}) in three sentences.`,
                send: true
            });
        } catch {
            await RingSDK.api.toasts.showToast({
                title: 'Ring Chat',
                message: 'Could not ask Ring Chat about the story.',
                toastVariant: 'error'
            });
        }
    };

    if (loading) {
        return (
            <Stack alignItems="center" justifyContent="center" sx={{ height: '100%' }}>
                <CircularProgress aria-label="Loading story details" />
            </Stack>
        );
    }

    const descriptionItems: DetailDescriptionItem[] = story
        ? [
            {
                sectionTitle: 'Publication data',
                fields: [
                    { name: 'Publication status', value: story.publication?.status ?? 'NEW' }
                ]
            },
            {
                sectionTitle: 'System info',
                fields: [
                    { name: 'Identifier (UUID)', value: story.id }
                ]
            }
        ]
        : [];

    return (
        <Detail
            empty={!story}
            main={{
                title: story?.title ?? '',
                mediaProps: story?.image ? { image: story.image.url } : undefined,
                onCloseClick: onClose
            }}
            descriptionItems={descriptionItems}
            bottomActions={story
                ? [
                    { name: 'Comments', icon: <MessageSquare />, onClick: openComments },
                    // Disabled, with the reason in a tooltip, where Ring Chat is not available. Detail draws the action in
                    // the text colour, so the icon alone carries the theme's AI colour, and only while it can be used.
                    {
                        name: 'Ask Ring Chat',
                        icon: <Bot color={isRingChatAvailable ? theme.palette.ai.main : undefined} />,
                        onClick: askRingChat,
                        disabled: !isRingChatAvailable,
                        disabledReason: 'Ring Chat is not available in this module.'
                    }
                ]
                : []}
        />
    );
};

export default StoryDetail;
