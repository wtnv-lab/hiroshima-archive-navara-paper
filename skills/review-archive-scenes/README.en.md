# Reviewing scenes that accompany testimony

[日本語](README.md) · **English**　|　`review-archive-scenes` v0.2.0

**When an archive adds a scene or a sound to a personal account, where do the narrator’s words end and the team’s interpretation begin?**

This toolkit grew out of work on the [Hiroshima Archive on Navara](https://hiroshima.archiving.jp/app/). It helps people who pair testimony with images, maps, sound or captions trace each addition to its sources, record their decisions and specify when to reconsider them. An AI assistant can compare sources, examine prototypes and outline alternatives. The people creating the archive decide what to present and take responsibility for that choice.

[Download the repository with the toolkit (ZIP)](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/archive/refs/heads/main.zip) · [Instructions](SKILL.md) · [Decision record](assets/decision.md)

[![A simulated mushroom cloud and markers for individual accounts on a 3D map of Hiroshima](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/raw/main/docs/navara-overview.png)](https://hiroshima.archiving.jp/app/)

The Hiroshima Archive on Navara, showing a reconstruction 29 seconds after detonation. The basemap uses adapted U.S. military aerial imagery from the Geospatial Information Authority of Japan.

## Start with one account

Gather the version you want to review, a relevant passage and a screenshot or description of the presentation. Share only material you have permission to provide. Keep quotations and personal details to a minimum.

- **With an AI assistant** — Attach the [instructions](SKILL.md) and [decision record](assets/decision.md), or paste their contents into the conversation. Both files are in Japanese. The English prompt below also works as a standalone exercise. Replace the first paragraph to use your own material.
- **By hand** — Copy the decision record or start with four fields in your own notes. Record the source passage, the addition, the decision and the conditions for reopening it.

```text
Fictional example. In prototype A, the second paragraph of a memoir reads
“I heard the signal to evacuate.” The exhibit plays a siren alongside
every account from the same area.

Review this example in English. Separate what the passage establishes,
what the exhibit team added and what remains uncertain. Identify what
to check in other accounts that use the same sound. What would visitors
gain or lose if the team kept the siren or removed it?
Use the decision record if provided. Propose alternatives and a condition
for reopening the review. Leave the team's final decision blank.
```

The writer heard a signal. The passage leaves the sound unspecified. Even if another source identifies the signal as a siren, each account needs its own review. A team could write, “If visitors attribute the word ‘siren’ to the writer, the curator will compare a silent version with one that credits the sound source.” This is a proposed trigger for review.

### Using the skill in Codex

Extract the ZIP linked above. Copy the entire `skills/review-archive-scenes` folder into `.agents/skills/` at the root of your working repository. Check that `.agents/skills/review-archive-scenes/SKILL.md` exists. Begin your request with `$review-archive-scenes`. See the [Codex guide to skills](https://developers.openai.com/codex/skills/).

## Review the implementation and the criteria

A playback test can pass even when it leaves out accounts that should have been included. In the **inner loop**, compare prototypes against the same criteria and refine the implementation. In the **outer loop**, revisit historical sources and testimony to reassess the criteria themselves. Start with whichever of these five questions fits the issue at hand.

| Design insight | Question for the team |
|---|---|
| 1. Turn prior knowledge into a question | What behavior should change? Which historical source could test our explanation for it? |
| 2. Identify what the sources can establish | Can a regional rainfall map establish what happened at one location? Which values did the team supply? |
| 3. Specify what changes and what stays fixed | At the same time and viewpoint, does smoothing a cloud’s outline preserve its convective motion? |
| 4. Use the code to find accounts to reread | Does the program select the same accounts as a reading of the texts? Working back from a shared display rule, how much of the resulting scene does each account support? |
| 5. Take responsibility for the decision and its review | Who accepted the addition, and on what grounds? What would prompt a new comparison, who would conduct it and which versions would they compare? |

## Compare four fictional records

Compare [accounts selected by reading the text](examples/records.csv) with [accounts that trigger the sound in the exhibit](examples/scenes.csv). For this exercise, a text qualifies if it mentions a siren. Extract the ZIP and run the command in the `skills/review-archive-scenes` folder containing `SKILL.md`. The [script](scripts/trace.py) uses the Python 3.10+ standard library and runs offline without an AI assistant.

```sh
python3 scripts/trace.py examples/records.csv --flag candidate --other examples/scenes.csv --compare shown
```

| ID | Output under `ids` | Question to follow up |
|---|---|---|
| A | `left_only` · Text only | Did the team have a reason to omit the sound for an account that mentions a siren? |
| B | `right_only` · Exhibit only | What other source supports adding a siren? Can visitors identify that source? |
| C | `undecided` · Review pending | The sound plays. Which passage still needs checking? |
| D | `both` · Both | The account mentions a siren. Does it establish when and where this particular recording was made? |

The siren plays for both B and C. A reviewer has checked B and found no mention of a siren. C is still undecided. Keeping these categories separate helps the team decide what to look up next.

For an example from the archive, see the [instructions for comparing the wording of accounts with rain labels](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/tree/v1.1.0#雨の記述と時刻欄を照合する) in Japanese.

### Use your own records

Where possible, record candidate IDs and passage locations before consulting the program’s selection. Prepare two UTF-8 CSV files with one row per record and a unique `id`. Use `1` for selected, `0` for excluded and `?` or an empty field for undecided. A missing row has its own category. See the [CSV examples and field guide](references/checks.md) in Japanese.

For example, give `records.csv` the columns `id,candidate` for the text review and `scenes.csv` the columns `id,shown` for the display. Put both files and a copy of the `review-archive-scenes` folder in a working directory outside the public repository. Run this command from the working directory.

```sh
python3 review-archive-scenes/scripts/trace.py records.csv --flag candidate --other scenes.csv --compare shown
```

The script compares recorded judgments. Interpreting a passage and finding out what readers understood require separate work. The `ids` in the output can lead back to individual records. Check who may see them before sharing the results.
