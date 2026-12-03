
# PROJECT: SEJAL — A MAGICAL BIRTHDAY EXPERIENCE

## 1. Project Overview

Build a beautiful, interactive, romantic birthday surprise website for my wife, Sejal.

This is a personal birthday experience, not a generic birthday template.

The website should feel like a magical digital love letter, taking the visitor through a sequence of emotional and visually engaging experiences.

The website must be mobile-first, responsive, lightweight, maintainable, and deployable using GitHub Pages.

## 2. Technology Stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- Framer Motion for animations
- Lucide React for icons
- HTML Audio API for background music
- CSS animations and Canvas where appropriate
- GitHub Actions for deployment
- GitHub Pages for hosting

Use Next.js static export.

Do not introduce additional dependencies without a clear technical reason.

## 3. Design Direction

Theme: Magical, romantic, dreamy and elegant.

Visual identity:
- Midnight navy and deep purple backgrounds.
- Rose pink, lavender and champagne gold accents.
- Glowing stars and subtle particles.
- Floating hearts and soft light effects.
- Elegant typography.
- Smooth transitions.
- Layered visual depth.
- Subtle glassmorphism where appropriate.

Avoid:
- Generic birthday templates.
- Excessive gradients.
- Too many animations running simultaneously.
- Overcrowded layouts.
- Corporate-looking UI.
- Excessive emoji usage.

The design should feel premium, cinematic and emotionally engaging.

## 4. Website Experience

The website should follow this journey:

1. Welcome Screen
   - Magical starry background.
   - Personalized welcome message for Sejal.
   - An interactive surprise button.
   - Smooth transition to the next experience.

2. Birthday Celebration
   - Beautiful animated birthday cake.
   - Interactive candles.
   - Birthday wish interaction.
   - Celebration animations.

3. Memory Gallery
   - Polaroid-style photo cards.
   - Responsive photo gallery.
   - Individual captions.
   - Smooth image transitions.
   - Support for locally stored images.

4. Birthday Letter
   - Animated envelope.
   - Envelope-opening interaction.
   - Personalized birthday message.
   - Elegant typography and reading experience.

5. Grand Finale
   - Full-screen fireworks.
   - Floating hearts and particles.
   - Background music.
   - Final personalized birthday message.

## 5. Technical Architecture

Use reusable, isolated components.

Suggested structure:

src/
  app/
    layout.tsx
    page.tsx
    globals.css
  components/
    Welcome.tsx
    BirthdayCake.tsx
    PhotoGallery.tsx
    BirthdayLetter.tsx
    Fireworks.tsx
    MusicPlayer.tsx
  data/
    memories.ts
  config/
    birthday.ts

public/
  images/
    memories/
  music/
  fonts/

Adjust the structure only when technically justified.

Keep content separate from presentation.

Birthday messages, captions, names, and asset paths should be configurable rather than hardcoded throughout components.

## 6. Functional Requirements

- All interactions must work.
- The website must support mobile, tablet and desktop.
- Animations must remain performant.
- Respect prefers-reduced-motion.
- Background music must start only after user interaction.
- Include visible music play/pause controls.
- Handle missing images gracefully.
- Avoid unnecessary client-side rendering.
- Use semantic HTML and accessible controls.
- Ensure static export compatibility.

## 7. GitHub Pages Requirements

- Use Next.js output: 'export'.
- Configure the repository-specific basePath and assetPrefix when needed.
- Ensure image, CSS, JavaScript and audio paths work under the repository URL.
- Use GitHub Actions for automated deployment.
- Do not introduce server-only dependencies or API routes.
- Do not assume a custom domain.

## 8. Development Rules

IMPORTANT:

- Implement only the stage explicitly requested.
- Do not build the entire application in one attempt.
- Do not skip ahead to future stages.
- Do not rewrite unrelated files.
- Preserve existing working functionality.
- Avoid unnecessary architectural changes.
- Inspect existing files before modifying them.
- Do not overwrite user assets.
- Do not generate fake personal photos or invent personal memories.
- Use temporary placeholders when actual assets are unavailable.
- Do not claim features are implemented unless they actually work.

After every stage:
1. Summarize the files created or modified.
2. Explain important implementation decisions.
3. List any dependencies added.
4. Run relevant checks or builds.
5. Report errors honestly.
6. Explain how to test the completed stage.
7. Wait for approval before proceeding.

## 9. Overall Quality Goal

The finished website should feel like a carefully crafted romantic birthday gift.

It should be visually impressive but not overwhelming.

Prioritize emotional storytelling, elegant transitions, mobile experience, maintainable code and reliable GitHub Pages deployment.
