# Design System Specification: The Tactile Playroom

## 1. Overview & Creative North Star
This design system is built to transform a routine health task into a moment of digital joy. Moving away from the sterile, clinical aesthetic of traditional healthcare apps, we embrace a Creative North Star titled **"The Tactile Playroom."**

The system rejects the rigid, boxy constraints of traditional UI. Instead, it utilizes **Organic Geometry**—a blend of high-end editorial layouts and cozy life-sim aesthetics. We achieve a premium feel through intentional asymmetry, exaggerated typography scales, and a "squishy" physical presence. By overlapping elements and utilizing soft, layered depths, we create an environment that feels less like a utility and more like a premium, interactive toy.

## 2. Colors & Surface Philosophy
The palette is a high-energy, sun-drenched collection of tones designed to evoke optimism and warmth.

### The Color Logic
*   **Primary (Sun-Kissed Gold):** Used for the "Life Force" of the app—actions related to progress, rewards, and the Pet's happiness.
*   **Secondary (Friendly Azure):** Used for "Flow" states—navigation, scheduling, and calm information.
*   **Tertiary (Vitality Green):** Reserved for "Growth"—medication completion and health streaks.

### The "No-Line" Rule
To maintain the "cozy life-sim" feel, **1px solid borders are strictly prohibited.** Structural separation must be achieved through:
1.  **Background Shifts:** Placing a `surface-container-low` element on a `surface` background.
2.  **Tonal Transitions:** Using subtle shifts between container tiers to define boundaries.

### Surface Hierarchy & Nesting
Treat the UI as a physical stack of soft-touch materials. 
*   **Base:** `surface` (The floor of the room).
*   **Sections:** `surface-container-low` (Large content areas).
*   **Interactive Cards:** `surface-container-lowest` (Floating elements that demand touch).
*   **Inner Details:** `surface-container-high` or `highest` (Recessed areas for specific pill details).

### The "Glass & Gradient" Rule
Flat color is the enemy of dimension. 
*   **CTAs:** Use a subtle linear gradient from `primary` to `primary_container` (top-to-bottom) to give buttons a "pill-like" 3D volume.
*   **Overlays:** Use Glassmorphism for modals and pill-reminders. Apply a `surface` color at 70% opacity with a heavy backdrop-blur (20px-32px) to allow the "playroom" background to bleed through softly.

## 3. Typography
We utilize **Plus Jakarta Sans** for its unique balance of geometric clarity and friendly, rounded terminals.

*   **Display (Editorial Impact):** Use `display-lg` and `display-md` for the Pet’s name and daily pill counts. These should be set with tight letter-spacing (-0.02em) to feel like a cohesive brand mark.
*   **Headline & Title (The Narrative):** `headline-sm` is used for "Next Dose" or "Pet Status." It should feel bold and commanding yet approachable.
*   **Body & Label (The Utility):** `body-md` handles the instruction. Keep line-heights generous (1.5) to maintain the "breathable," premium feel.

The typography hierarchy relies on extreme scale contrast. A massive `display-lg` pill count next to a tiny, uppercase `label-md` "TO GO" creates a high-end editorial look that breaks the "standard app" mold.

## 4. Elevation & Depth
Depth in this system is achieved through **Tonal Layering**, not structural shadows.

*   **The Layering Principle:** Rather than using a drop shadow to lift a card, place a `surface-container-lowest` card on a `surface-container-low` background. The slight shift in brightness creates a "soft lift."
*   **Ambient Shadows:** Where a floating element (like a FAB or the Pet) requires a shadow, use a "Cloud Shadow." This is an extra-diffused blur (32px+) at 6% opacity, using the `on-surface` color tinted with a hint of `primary`. It should look like a soft shadow on a carpet, not a digital effect.
*   **The "Ghost Border" Fallback:** If accessibility requires a border, use `outline-variant` at 15% opacity. This "Ghost Border" provides a hint of structure without breaking the organic softness of the UI.

## 5. Components

### Buttons (The "Squishy" Action)
*   **Primary:** Rounded `full` (pill-shaped). Use the primary-to-container gradient. On press, scale the button down to 0.96 for a tactile "squish" effect.
*   **Secondary:** Rounded `xl`. Use `secondary_container` with `on_secondary_container` text. No border.

### Cards & Lists (The Content Blocks)
*   **Cards:** Use `xl` (3rem) corner radius. Forbid the use of divider lines. Separate items in a list by increasing the vertical spacing to `24px` and using a `surface-container-low` background for the even-numbered items.
*   **Pill Chips:** Selection chips should use the `full` radius and toggle between `surface-container-high` (unselected) and `tertiary_container` (selected).

### The "Pet Stage" (Contextual Component)
A dedicated `surface_container` area at the top of the screen with a `lg` radius at the bottom. This creates a "stage" for the Pill Pet animation, visually separating the "Game" from the "Tracker" data below.

### Progress Bubbles (Custom Component)
Instead of a linear progress bar, use a series of overlapping circles (`tertiary` color) that fill up. This reinforces the "bubbly" aesthetic.

## 6. Do's and Don'ts

### Do:
*   **Do** embrace white space. Treat the screen like a gallery where every element has room to breathe.
*   **Do** use asymmetrical layouts. A card slightly offset to the left or a headline pushed to the right adds a custom, editorial feel.
*   **Do** use the `xl` and `full` corner radii for almost everything. Sharp corners are forbidden in the playroom.

### Don't:
*   **Don't** use 1px dividers. If you need to separate content, use a change in surface tone or a wider margin.
*   **Don't** use pure black or pure grey for text. Always use `on-surface` or `on-surface-variant`, which are tinted with the brand's warmth.
*   **Don't** use standard "drop shadows." If it looks like a default CSS shadow, it’s too harsh for this system.