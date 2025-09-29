# Design Guidelines: Math Document Processing Pipeline

## Design Approach
**Selected Approach:** Design System Approach (Utility-Focused)
**Rationale:** This is a productivity tool prioritizing efficiency, data processing, and technical workflows. Users need clear visual hierarchy, reliable interactions, and minimal cognitive load.

## Core Design Principles
- **Clarity First:** Every interface element should clearly communicate its function
- **Progressive Disclosure:** Show information in digestible stages matching the 3-step workflow
- **Technical Precision:** Design reflects the analytical nature of math document processing
- **Workflow Continuity:** Visual consistency across all three stages

## Color Palette
**Light Mode:**
- Primary: 219 89% 60% (Modern blue for actions and navigation)
- Background: 0 0% 98% (Clean white base)
- Surface: 0 0% 95% (Subtle gray for cards/containers)
- Text Primary: 0 0% 15% (Near-black for readability)
- Text Secondary: 0 0% 45% (Gray for supporting text)
- Success: 142 71% 45% (Green for successful operations)
- Warning: 38 92% 50% (Orange for processing states)

**Dark Mode:**
- Primary: 219 89% 65% (Slightly lighter blue)
- Background: 0 0% 9% (Deep dark background)
- Surface: 0 0% 14% (Elevated surface gray)
- Text Primary: 0 0% 95% (Near-white)
- Text Secondary: 0 0% 65% (Muted gray)

## Typography
**Font Stack:** Inter (Google Fonts) for UI, JetBrains Mono for code/JSON
- **Headers:** 24px/32px/40px (semibold)
- **Body:** 16px (regular), 14px (supporting text)
- **Code/JSON:** 14px monospace (JetBrains Mono)

## Layout System
**Spacing Units:** Tailwind units of 4, 6, 8, 12, 16
- Container max-width: 1200px
- Section padding: p-8
- Card spacing: p-6
- Element gaps: gap-4 to gap-8

## Component Library

### Stage Headers
Clean section headers with step indicators (1, 2, 3) showing current position in pipeline

### File Upload Interface (Stage 1)
- Large drag-and-drop zone with dashed border
- Clear file type indicators (PDF, JPG, PNG)
- Progress indicators for processing

### JSON Display Components
- Syntax-highlighted JSON viewer with collapsible sections
- Copy-to-clipboard functionality
- Export buttons for data portability

### Processing Status Cards
- Loading states with progress bars
- Success/error states with clear iconography
- OCR confidence indicators

### Slide Preview Components (Stage 3)
- Thumbnail grid for generated slides
- Live preview with MathJax rendering
- Export format selection (HTML/PPT)

## Navigation & Flow
- **Top Navigation:** Simple breadcrumb showing current stage
- **Stage Progression:** Clear "Next Stage" CTAs
- **Back Navigation:** Easy return to previous stages with data preservation

## Data Visualization
- **JSON Structure Tree:** Expandable hierarchy view
- **Formula Preview:** Live LaTeX rendering in extraction results
- **Image Thumbnails:** Grid layout for extracted images with zoom capability

## Interactions
- **Minimal Animations:** Subtle fade-ins for state changes
- **Immediate Feedback:** Loading states, success confirmations
- **Error Handling:** Clear error messages with retry options

## Images
No large hero images needed. Focus on:
- **Icons:** Use Heroicons for consistent interface elements
- **Thumbnails:** Small previews of extracted images and generated slides
- **Status Indicators:** Visual feedback for processing states

This design prioritizes functional clarity while maintaining a modern, professional appearance suitable for technical users processing mathematical content.