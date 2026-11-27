# HepatoPlan

**Interactive 3D liver resection planning and volumetric analysis pitch deck**

HepatoPlan is a presentation-focused React application that demonstrates a modern workflow for pre-operative liver resection planning. It combines an interactive Three.js liver model, volumetric analysis concepts, anatomical visualization, and a polished slide-deck interface.

**Live demo:** [https://hepatoplan.vercel.app](https://hepatoplan.vercel.app)

## Highlights

- Interactive 3D liver visualization
- Pitch-deck-style slide navigation
- Medical and surgical planning storyboards
- Volumetric analysis presentation
- Thumbnail overview modal
- Presenter view for presentations
- Keyboard navigation and full-screen support
- Print-friendly deck layout
- Reduced-motion support
- Responsive Tailwind CSS interface

## Tech Stack

- React 19
- TypeScript
- Vite
- Three.js with `@types/three`
- Framer Motion
- Tailwind CSS
- PostCSS
- Lucide React
- Google Font packages

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm

### Installation

```bash
git clone https://github.com/ETHAN071104/HepatoPlan.git
cd HepatoPlan
npm install
```

### Development

```bash
npm run dev
```

Open the local URL printed by Vite in your browser.

### Production build

```bash
npm run build
npm run preview
```

## Controls

- Use the deck controls to move between slides.
- Open the overview to jump directly to a slide.
- Launch presenter view for a dedicated presentation mode.
- Use full-screen mode for deck presentations.
- Use the print action or browser print dialog for print/export workflows.

## Project Structure

```text
src/
├── App.tsx                 # Deck state and slide rendering
├── main.tsx                # React entry point
├── index.css               # Global and Tailwind styles
├── components/
│   ├── DeckChrome.tsx      # Navigation and presentation controls
│   ├── LiverViewport3D.tsx # Interactive Three.js liver viewport
│   ├── MotionPrimitives.tsx# Motion and animation helpers
│   ├── OverviewModal.tsx   # Slide overview
│   ├── PresenterView.tsx   # Presenter mode
│   ├── SlideThumbnail.tsx  # Deck thumbnails
│   └── Slides.tsx          # Presentation slide content
├── data/
│   └── deckData.ts         # Deck configuration and data
└── hooks/
    └── useDeckNavigation.ts# Deck navigation behavior
```

## Medical Disclaimer

HepatoPlan is a visualization and pitch-deck prototype. It is not a medical device and must not be used as the sole basis for diagnosis, surgical decisions, or patient care. Any clinical implementation would require appropriate validation, regulatory review, and oversight by qualified healthcare professionals.

## License

License information has not yet been added to this repository.

## Author

Created by [ETHAN071104](https://github.com/ETHAN071104).
