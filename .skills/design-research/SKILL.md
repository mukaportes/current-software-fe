---
name: design-research
description: Research design and UI/UX patterns for components, layouts, design systems, visual assets, motion, UI refactors, and design documentation. Turn findings into a standalone HTML preview by default. Use for reference gathering and design comparisons ahead of implementation.
---

# Design Research

## Define what the research needs to answer

Identify the UI surface, user task, and decision the research should support. Use the supplied screenshots, links, assets, and code as the starting point. For an existing product, read applicable repository instructions and design system materials. Capture relevant constraints such as stack, tokens, responsive behavior, or accessibility. For a refactor, establish the current state from available evidence and preserve existing behavior in the proposed direction unless the brief changes it.

## Find and evaluate references

Use the relevant sections of [the source catalog](references/sources.md). Treat entries as starting points. Follow listings through to the specific demo, shipped screen, docs, or source repo that supports the finding. Use more sources when they resolve a gap or expose a meaningful tradeoff. If a source cannot be inspected, record the limitation and use other relevant evidence.

For each shortlisted reference, link the exact page and explain what was observed, what transfers to the product, and what requires adaptation. A gallery entry can illustrate a visual pattern. Verify behavior, compatibility, dependencies, and reuse terms against the original demo, code, or docs when those claims affect a decision. Mark assumptions and unverified claims. Confirm terms before copying source or assets. Use remove.bg as a utility when relevant and obtain authorization before uploading user assets to a third-party service.

Compare options against criteria that could change the decision. For example, compare keyboard and touch states for a component, reading order at narrow widths for a layout, token and primitive fit for a design system, or transition purpose and reduced-motion behavior for animation. Keep the shortlist proportional to the brief and explain the recommendation when the evidence supports one.

## Deliver the research as HTML

Unless the user explicitly asks for another format, create a standalone HTML file and return a clickable link to it. Use the requested destination or a writable workspace location. Make the file open directly in a browser without a build step. Embed the preview styles and any small interaction scripts. Keep core findings and previews usable without external dependencies. Link to original demos for behavior that needs the source site.

Include the question, the findings with source links near each claim, and a visual preview suited to the brief:

- Components and motion: Show meaningful states and interactions. Include keyboard and reduced-motion behavior where relevant.
- Layouts: Show the important viewport changes and the content hierarchy.
- Design systems and documentation: Show representative tokens and patterns in context, with usage guidance where it affects a decision.
- Refactors: Show the current and proposed UI using the same content or states when possible.

Label screenshots, independent recreations, and proposed designs so readers can tell what they are seeing. If the current UI or a source is unavailable, identify the gap instead of inventing a baseline. Keep prototypes in the research artifact unless the user asks for implementation in the product.

Open the finished file in a browser when available. Check the relevant viewport widths, interactions, keyboard behavior, and embedded assets. Report any verification limits in the handoff.
