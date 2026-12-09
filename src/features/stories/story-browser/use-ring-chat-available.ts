import { useEffect, useState } from 'react';

// Whether Ring Chat can be opened in this module. The framework UI may learn it only after the module has loaded, so
// the view follows the chat's state: the listener goes first, then the current state is read.
export const useRingChatAvailable = (): boolean => {
    const [isAvailable, setIsAvailable] = useState(false);

    useEffect(() => {
        const stop = RingSDK.api.chat.onStateChange((state) => setIsAvailable(state.isAvailable));

        RingSDK.api.chat.getState()
            .then((state) => setIsAvailable(state.isAvailable))
            .catch(() => setIsAvailable(false));

        return stop;
    }, []);

    return isAvailable;
};
