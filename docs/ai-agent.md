# Ring Agents and Ring Chat

How the example module works with AI agents: a hook of Ring Agents, and Ring Chat. Back to the [README](../README.md).

## What it is

- A **hook** of Ring Agents is a task with a contract: a name, a prompt, a schema of the values the module sends and a schema of the result it gets back. The module sends the values and reads a result that Ring Agents has already checked against the schema, so it writes no prompt, names no agent and parses no text. The prompt and the agent live in Ring Agents and can change without a release of the module.
- **Ring Chat** is the chat panel of Ring Publishing, opened from the top bar. Its agent can use the tools the module registers in WebMCP, and the module can open the chat and give it a message in the user's name.

The API is described in [Use Ring Agents in a module](https://developer.ringpublishing.com/howto/build-a-module/use-ring-agents.html).

## The hook: checking a comment

In the add-comment view, **Check** in the comment check runs the `check-comment` hook with `RingSDK.api.agents.runHook()`. The values carry everything the agent needs, so the agent needs no tools of its own:

| Value | What it is |
|---|---|
| `storyTitle` | the title of the story |
| `comment` | the comment as it is written so far |
| `existingComments` | the comments already on the story, each with `author`, `createdAt` and `text` |

The result is an object: a `verdict`, `ok` or `needs_work`, a `reason` and, with `needs_work`, a `suggestion` - the comment rewritten. The view shows the verdict as a chip with the reason under it, and **Use the suggestion** puts the rewritten comment into the field. Once the comment is changed, the result is no longer shown, as it was for the earlier text.

`runHook()` resolves with how the run ended, in `outcome`: the view shows a result for `success` and a short message for anything else. A run that fails rejects, and the view shows the error's message. **Stop** aborts the `AbortSignal` the hook was run with, which cancels the run in Ring Agents too.

The code is in `src/features/stories/comments/`: `use-comment-check.ts` runs the hook, `comment-check.tsx` shows its result.

## Ring Chat: asking about a story

While the Story Browser is open, it registers three tools with `RingSDK.api.webMCP.registerTool()`:

- `read_story` returns a story's title, leads and text blocks from Content API;
- `search_stories` finds stories by a phrase and, optionally, a publication status, without changing the list;
- `filter_stories` sets the publication status filter of the story list.

In a story's detail, **Ask Ring Chat** is enabled only while Ring Chat is available in the module (`isAvailable` of `RingSDK.api.chat.getState()`, followed with `onStateChange()`); otherwise it is disabled and its tooltip says why. It calls `RingSDK.api.chat.appendMessage()` with a question about the story and `send: true`. Ring Chat opens and sends the question as the user's message; its agent reads the story with `read_story` and answers. The user can go on with the conversation in the chat: "find similar stories", "show only published ones".

```ts
await RingSDK.api.chat.appendMessage({
    text: `Summarize the story "${story.title}" (id ${story.id}) in three sentences.`,
    send: true
});
```

Without `send`, the text is only written into the chat's input, for the user to change and send. Where the chat cannot take the message, the call rejects and the view shows a toast.

The code is in `src/features/stories/story-browser/`: `use-story-tools.ts` defines and registers the tools, `use-ring-chat-available.ts` follows whether the chat is available, `components/story-detail.tsx` asks Ring Chat.

## Running it

The module needs no API granted for it, and its users no capability of Ring Agents: a hook takes none, and Ring Chat needs nothing from the module.

In the Ring Agents panel, open **Plugins**, add the marketplace `ringpublishing/module-ui-examples` and install the `example-module-agents` plugin. It brings the agent `comment-checker` and the `check-comment` hook; its files are in [`plugins/example-module-agents/`](../plugins/example-module-agents). Choose a model for the agent if the panel asks for one.

A hook is bound for one module, so the plugin cannot bind `check-comment` to yours. Bind it in the panel: for your module, the agent `comment-checker` and the prompt in the comment of [`bindings.yaml`](../plugins/example-module-agents/com.ringpublishing.agents/bindings.yaml).

Without the hook the rest of the example works as before: the comment check says the hook is not set up and points here; any other failure shows the error of the run.
