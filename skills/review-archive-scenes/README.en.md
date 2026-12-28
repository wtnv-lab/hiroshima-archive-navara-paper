# Reviewing scenes that accompany testimony

[日本語](README.md) · **English**　|　`review-archive-scenes` v0.2.0

**Whose words are “black rain”?**

[Kasumi Miyai](https://hiroshima.archiving.jp/app/testimonies/en/heiwa_wo_inoru21.html) describes people sitting quietly in the rain at Shukkeien Garden in Hiroshima. She says nothing about the color of the rain. In the December 15, 2026 snapshot of the [Hiroshima Archive on Navara](https://hiroshima.archiving.jp/app/), the time display reads “Black Rain” when the rain scene begins.

We added those words. Another source, [Jitsuto Chakibara’s drawing and its accompanying text](https://www.pcf.city.hiroshima.jp/BPW/english/15.html), documents black rain at the same garden. How can we share that history while making clear what Miyai herself wrote?

Changing a single caption can affect many accounts. We built this toolkit to help people who create archives and exhibitions trace where a detail appears and check it against each person’s words. An AI assistant can help trace those connections and compare alternatives.

**The people making the exhibit decide what to include.** Recording their reasons and what might change their minds helps the next curator revisit the decision.

[Instructions](SKILL.md) · [Decision record](assets/decision.md) · [Download the toolkit and examples (ZIP)](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/archive/refs/heads/main.zip)

[![A simulated mushroom cloud and markers for individual accounts on a 3D map of Hiroshima](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/raw/main/docs/navara-overview.png)](https://hiroshima.archiving.jp/app/)

The Hiroshima Archive on Navara, 29 seconds after detonation in the simulation. The map uses adapted U.S. military aerial imagery from the Geospatial Information Authority of Japan.

## Start with one account

Choose a passage and one detail your team added, such as a sound, an image or a caption. Here’s a fictional example from an exhibition.

### Ask an AI assistant

Try the prompt below on its own. For a more detailed review, attach or paste the [instructions](SKILL.md) and [decision record](assets/decision.md). Both files are in Japanese. When using real accounts, share only material you have permission to provide and keep personal details to a minimum.

```text
The second paragraph of a memoir reads, “I heard the signal to evacuate.”
When a visitor opens the memoir, the exhibit plays a siren.

Please review this example in English. Separate what the passage tells us,
what the exhibit team added and what remains uncertain.
Which passages should we check in other accounts that use the same sound?
Compare keeping the sound with removing it. What might visitors gain or lose?
Suggest a reason to reopen the review. Leave the final decision to our team.
```

### Record your team’s decision

You can also work through the questions with colleagues without using AI. Here is how a team might fill in four fields of the decision record.

| Entry | Example from the fictional exhibit |
|---|---|
| Source passage | Paragraph 2 says “I heard the signal to evacuate.” The writer leaves the type of signal unspecified. |
| What we added | We chose a recording of a siren and set it to play when the memoir opens. |
| Decision and reason | We’ll turn off automatic playback. Visitors can play the recording separately, with its source in view, so they can distinguish the two records. |
| When to reconsider | If a visitor recalls the writer using the word “siren,” the curator will compare the separate audio option with a version that omits the recording. |

This decision concerns one memoir and one recording. Another writer may have named the siren explicitly. That account deserves its own review.

## Five questions for the team

Does the exhibit play the sound as intended? Testing and refining playback is the **inner loop**. Which accounts should have sound in the first place? Returning to the sources to reconsider the selection criteria is the **outer loop**. You can move between the two whenever a question arises.

| What to examine | Question to ask |
|---|---|
| 1. Your starting assumption | What would we like to change on screen? Which source could help us test our explanation for what we see? |
| 2. The limits of a source | Can a regional rainfall map tell us whether it rained at one particular spot? |
| 3. What changes and what stays fixed | At the same time and viewpoint, does the cloud still roll back on itself after we smooth its outline? |
| 4. The reach of a shared setting | Which accounts mention a siren? If we start with the list of accounts that play the sound, which passages should we reread? |
| 5. What the next curator needs to know | Who decided, and why? What would prompt a fresh comparison, who would make it and which versions would they compare? |

## Compare several accounts

Here are four fictional records. We can compare [what a reviewer found in each text](examples/records.csv) with [what plays in the exhibit](examples/scenes.csv).

| Account | Mentions a siren | Plays the sound | What to check next |
|---|---|---|---|
| A | Yes | No | Ask the team why it left out the recording. |
| B | No | Yes | Look for the source that informed the choice of sound. |
| C | Pending review | Yes | Read the relevant passage before drawing a conclusion. |
| D | Yes | Yes | Check when and where the recording was made. |

Visitors hear the same sound for B and C. In B, a reviewer checked the text and found no mention of a siren. In C, the question is still open. Keeping those findings separate helps the team decide where to look next.

[See how we compared 24 accounts with rain scenes in Hiroshima (in Japanese).](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/tree/v1.1.0#雨の記述と時刻欄を照合する)

<details>
<summary>Run the example in Python or compare your own records</summary>

Extract the ZIP and run the command in `skills/review-archive-scenes`. The [script](scripts/trace.py) uses the Python 3.10+ standard library and runs offline without an AI assistant.

```sh
python3 scripts/trace.py examples/records.csv --flag candidate --other examples/scenes.csv --compare shown
```

In the output under `ids`, A appears in `left_only`, B in `right_only`, C in `undecided` and D in `both`. The script compares judgments already recorded in the files. The team interprets the passages.

Where possible, make a list of candidate accounts and passage locations before looking at the playback list. Prepare two UTF-8 CSV files, each with one row per record and a unique `id`. Use the columns `id,candidate` in `records.csv` for the text review and `id,shown` in `scenes.csv` for playback. See the [CSV guide](references/checks.md) in Japanese.

Use `1` for yes, `0` for no and `?` or an empty field for undecided. Missing rows have their own category.

Put both files and a copy of the `review-archive-scenes` folder in a working directory outside the public repository. Run this command from that directory.

```sh
python3 review-archive-scenes/scripts/trace.py records.csv --flag candidate --other scenes.csv --compare shown
```

IDs can lead back to individual accounts. Check who may see them before sharing the results.

</details>

<details>
<summary>Use the skill in Codex</summary>

Extract the ZIP. Copy the entire `skills/review-archive-scenes` folder into `.agents/skills/` at the root of your working repository. Check that `.agents/skills/review-archive-scenes/SKILL.md` exists. Begin your request with `$review-archive-scenes`. See the [Codex guide to skills](https://developers.openai.com/codex/skills/).

</details>
