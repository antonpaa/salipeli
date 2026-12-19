# Salipeli • director’s brief

Build a Finnish, landscape, tap-to-play gym comedy from spec.md. On opening, sell five ridiculous, distinct athletes in a single glance. Within two taps of starting, teach a lift. Reward both patient balanced training and the audacity of showing off; let spectators, escalating roars and a rogue plate tell little stories. Losing must be readable, funny and quick to retry. Never display energy as a number. Energy is 275 with no top-up during the workout; the protein bar was removed (owner-approved, overrides spec §4.1 and §10) so that a workout lasts about 6–10 minutes. Keep the competitive rules reproducible, titles worth sharing, and offline play honest.

## Art direction

**Decision: D — Nordic daylight** supersedes pixel rendering in spec §§1,7. Keep the sunny timber gym, lake and pine views, natural oak, evergreen pads, charcoal steel and long soft shadows. Barlow and Barlow Condensed, italic sports wordmark. Ink #123932, pine #195345, ember #c04c27, paper #fcf9ef. Reference: [room](captures/04-nordic.png). The other studies and sunset pixel assets are historical, not alternate production skins.

**Approved character direction:** [illustrated gym regulars](captures/29-gym-regulars.png), [selection](captures/21-tiina.png), [actual play](captures/30-make.png). The gym character sheet supplied by the user supersedes the earlier fighting-game analogy. Adult anatomy, fine outlines, soft painted colour, distinct outfits, and exaggerated gym comedy. Keep the original Finnish cast. Make goes from deadpan to a full bearded roar. Avoid anime, round joint caps, seams across bare elbows, tube highlights and rigid mirror poses. Keep all five portraits visible at once with the same faces as gameplay. Tiina has relaxed shoulders, no floating glove. Keep the gym unobstructed until a station is selected. See [handoff](HANDOFF.md) for the remaining implementation and release checks.

    trophy / hall    SALIPELI    sound / help
                  Valitse hahmo
    [Make] [Jonna] [Tuula] [Tiina] [Kalle]
         stats • selected name & character hook
             nickname  |  start workout

## Delivery gates

1. Agree on data, temporal rules, art and screen-space contracts. Preserve the original spec; resolve contradictions explicitly.
2. Parallel production: score engine and tests; AWS and validation; original portraits; isometric stage and machines; animated bodies. Director owns integration, UI, timing, NPC choreography, interaction and audio.
3. Vertical loop through a real lift, finish and replay. Add interruption handling, feedback, etiquette, audience, recovery, risk/reward and share card. No mock rankings. Keep content in editable tables.
4. Inspect art in context: silhouette at phone size, facial expression, clusters and shading, pose and motion, then cohesion and touch clarity. Test scoring, API, navigation, failure paths, desktop + emulated landscape and portrait, production build and payload. Separate physical-device and cloud checks from local evidence.
5. Release gate: confirm AWS account, region, stack and approval before creating resources or publishing. Smoke-test dev before prod. Future floorplans and machines should change data, not the scoring engine.
