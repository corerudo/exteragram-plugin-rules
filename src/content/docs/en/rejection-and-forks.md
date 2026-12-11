---
title: Rejections and forks
description: Correctable rejection reasons, independent-value criteria, and fork publication rules.
---

This section describes reasons for which a plugin may be rejected but which can generally be corrected. Such a rejection is not the same as an absolute prohibition: after making improvements, the author can submit the plugin again.

## Duplication without noticeable advantages

A plugin may be rejected if it duplicates the capabilities of:

- exteraGram;
- AyuGram;
- Telegram, including features available in closed or unreleased beta versions;
- an already published plugin.

If a similar plugin is not present in this channel but the application was rejected for duplication, it means that an equivalent exists in another reviewed channel, or the proposed feature has no noticeable advantages.

### What counts as a noticeable advantage

At least one of the following conditions must be met:

- new features that the equivalent does not have;
- noticeably better performance or stability;
- the equivalent has not been updated for more than four months and partially does not work on the current version.

The existence of an old similar plugin in the catalog is not an argument for publishing a new one. Some of these plugins were published before the rules were tightened and are gradually being removed.

## Too simple a task

A separate plugin is not needed for actions that do not require independent functionality, for example:

- changing a single color;
- replacing a single icon or a single word;
- opening a single link;
- sending a pre-prepared message.

## Raw implementation

A plugin is rejected if it has critical errors, breaks the interface, lags, or is implemented unreliably.

It is also unacceptable to hardcode values that should be updated, such as exchange rates, links, or keys.

:::caution[Important]
**A good idea with a bad implementation still leads to rejection.** Improve the plugin and submit it again.
:::

## A joke without practical value

Plugins that meaninglessly replace text or are designed only for local insider memes and have no practical value are not accepted.

:::tip[Exception]
Genuinely funny and relevant meme plugins may be considered.
:::

## Use of AI without sufficient refinement

Using AI is not prohibited by itself. The author may use it during development if they:

- understand the plugin's code and logic;
- have independently tested its functionality;
- are responsible for the final result;
- have brought the implementation to the required quality level.

The finished plugin is evaluated, not the tool used to create it. Out-of-place or poor-quality design, errors, and untested code may become a reason for rejection.

If the plugin is well implemented, tested, and compliant with the rules, using AI does not hinder publication.

## Fork rules

A fork may be published if all of the following conditions are met simultaneously:

1. The author of the original plugin permitted publication of the fork. The permission is confirmed by a screenshot or a link to the message.
2. The authorship of the original developer is preserved.
3. The description lists exactly what has been changed.

Not accepted:

- forks for cosmetic changes — renaming, changing a color, or a few lines;
- forks of actively maintained plugins whose author continues to regularly develop the original.
