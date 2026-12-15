# Mantine, healed by Dextractor

Mantine 9.9.1 (MIT) mounted in all ten rows of Dextractor's 85-tile grid and healed against justinperea.com's tokens.

- `adapter.json`: the library, its licence, and which of Dextractor's rows each Mantine component fills (EmptyState is composed from Stack, Title and Text; Mantine has none).
- `shared.tsx`: one MantineProvider per component, and Mantine's theme variables pointed at the `--adapter-*` bridge. Mantine's stylesheets load in their cascade-layered form, so a look file's single class overrides them.
- `baseline-scoped.css`: the rules of Mantine's global baseline that its components rely on, scoped to the mounted subtree and kept at zero specificity.
- `<Row>/function.tsx`: Mantine's component with Dextractor's props, part names on Mantine's inner elements through `classNames` and `attributes`.
- `<Row>/look.module.css`: the healed look file: the `--adapter-*` bridge (each a single `var()` of a reference token) and the patches the gate accepted.

## Result

Unhealed, 85 of 85 tiles fail (total score 1,069). Healed through the gate, 71 of 85 pass (total 28). These files were healed again under a stricter gate that also refuses a patch worsening a screen that embeds its row: 13 patches accepted, 3 refused for worsening the orders screen at 320 px, and the fixes found instead are what these files hold. Nine rows pass on all seven columns.

Not healed, because it is Mantine's design: Badge, and the orders screen that shows Badges. Mantine's Badge type is 11 px at weight 700; the reference's type scale has neither, and the gate freezes a component's font size and weight on the rest column, so a heal may not change them. Whether to restyle the library's Badge is a design decision for a person.

Evidence: `evidence/gate-screens.json` (the stricter-gate run, every refusal and its reason), `evidence/mantine-cleanup.json` (scores, the causes fixed before the heal, the remaining findings) and the rest and dark screenshots beside it.
