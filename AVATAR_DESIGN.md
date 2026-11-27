# Role profile avatars

The account menu, sidebar and profile use locally hosted 3D emoji artwork. Each role has its own four-color palette, gradient frame and matching light/dark surface. Existing profile photos take precedence; failed photos fall back to role artwork. The role label remains available to screen readers. Management identity takes precedence over its underlying admin user role.

| Role | Main colors | Artwork |
| --- | --- | --- |
| Student | Cobalt, sky blue, butter yellow, peach | `public/avatars/student-3d.webp` |
| Trainer | Teal, mint, gold, coral | `public/avatars/trainer-mentor-v2.webp` |
| Admin | Violet, lavender, apricot, pink | `public/avatars/admin-3d.webp` |
| Management | Burnt orange, honey, champagne, coral | `public/avatars/management-3d.webp` |

All four final images are 256 × 256 transparent WebP files, approximately 14–16 KB each. Artwork is loaded as an image asset rather than embedding base64 in application JavaScript. The avatar component supports the existing 24/32/40/48/64 pixel sizes and larger profile classes. No identity, permission, password or progress records are changed by this visual update.

## Generation details

Generated with the built-in `image_gen` tool via the imagegen skill. The source PNGs remain under `/Users/kerthik/.codex/generated_images/01a1d071-295c-7ed1-bad0-e655fd9c5abb/`; final app assets live in `public/avatars/`. Optimized WebP copies preserve alpha transparency.

Each role used this final prompt template, with the role, accessory and palette substituted from the list below:

> Use case: stylized-concept. Asset type: small profile avatar for OrivianCampus {role} accounts. Create one premium modern 3D emoji character, gender-neutral friendly rounded warm-peach emoji face, pillowy clay material with subtle satin gloss, expressive dark round eyes and tiny eyebrows, tasteful blush, {accessory}. A compact head-and-shoulders bust, centered, front view with a very slight 3/4 turn, large face, simple silhouette readable at 32px. Four main role colors: {palette}. Studio softbox lighting from top left, realistic ambient occlusion and sculpted volume. Rich but restrained color; contemporary app-quality 3D clay illustration. Subject occupies 82 percent of square canvas with generous safe margin around the head. Transparent background, no disc or card background, no lettering, no numbers, no labels, no logos, no watermark, no extra floating objects, no photorealistic human skin. One character only.

- Student accessory: a simple soft blue graduation cap, a confident curious smile. Palette: cobalt blue #477CEB, sky blue #8CCBFF, butter yellow #FFD66E, warm peach #FFB69A.
- Trainer accessory: a simple mint headset with small microphone, an encouraging open smile. Palette: emerald teal #22A88C, mint #93E2C8, warm gold #F6C667, coral #F29985.
- Admin accessory: simple rounded violet eyeglasses, a composed friendly smile. Palette: violet #8B6BE8, lavender #C7B7FA, warm apricot #FFC18B, soft pink #F3A5CD.
- Management accessory: a neat small gold earpiece and a simple champagne jacket collar, a calm friendly smile. Palette: burnt orange #D98940, honey gold #F6C35B, pale champagne #FFE4AF, warm coral #E98D7D.

## Trainer replacement · v2

The trainer avatar now uses `public/avatars/trainer-mentor-v2.webp`: an adult mentor portrait with a restrained smile, glasses and teal clothing. The four role colors remain unchanged. It was generated with the built-in `image_gen` tool; a new filename refreshes the image in browsers. Original source: `/Users/kerthik/.codex/generated_images/01a1d071-295c-7ed1-bad0-e655fd9c5abb/exec-f130b1a3-9d5b-4b26-a4f2-bf5690944f82.png`.

Final prompt:

> Use case: stylized-concept. Asset type: premium small trainer profile avatar for OrivianCampus, replacing a childish headset character. Create one sophisticated adult mentor 3D emoji portrait, approximately age 30–40, approachable and confident, gender-neutral styling, mature facial proportions, neat short dark wavy hair, subtle rounded metal-frame glasses, warm closed-mouth smile, calm expressive dark eyes, small realistic nose, restrained warm-peach skin, clean teal collared shirt with a simple mint jacket lapel. Modern polished 3D clay-and-satin illustration, carefully sculpted depth, smooth surfaces and beautiful soft studio lighting from upper left with gentle ambient occlusion. Four coordinated accent colors: emerald teal #22A88C, mint #93E2C8, warm gold #F6C667, muted coral #F29985. Compact head-and-shoulders bust centered on square canvas, nearly front-facing with a slight natural turn; face large enough to remain clear at 32 pixels, balanced head-to-shoulder proportions. Entire head and shoulders fit within 85 percent of canvas, safe transparent margin. No headset, no microphone, no enormous hair, no baby face, no big open cartoon mouth, no graduation cap, no text, no logos, no badge, no background card or circle, no props, no watermark. Genuinely transparent background.
