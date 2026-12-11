# Real estate marketing landing page

The page uses HTML, CSS, and JavaScript with local images and fonts and requires no build step. Run `python -m http.server 8080 --bind 127.0.0.1` from this folder and open `http://127.0.0.1:8080/`. Opening `index.html` directly also works with system font fallbacks in browsers that restrict local web fonts.

## Reference and implementation

The [Osumare Figma design](https://www.figma.com/design/pZ8hjft3HbvPW6A5LErWXe/Landing-page-design?node-id=0-1) supplies the desktop composition, illustrations, type hierarchy, and section order. The card grids, split sections, contact form, and footer reflow at smaller widths. The Unslop review focused on consistent spacing, readable copy and controls, keyboard focus, and restrained interaction feedback within the design.

The contact form validates inputs locally and displays an accessible status message. The assignment specifies no message delivery endpoint. The testimonial poster opens the featured quote because the reference does not supply playable footage or additional slides. The first two FAQ entries use distinct questions and answers in place of the repeated question in the reference. The X and Pinterest icons remain visible with disabled controls because the reference omits profile addresses.

## Assets

The Figma connector could not access the file, so the publicly visible canvas served as the visual reference. Local artwork comes from matching [design exports](https://github.com/yc0519165/Osumare-Frontend-Assignment/tree/main/images) and [design icons and illustrations](https://github.com/chaitanya-kanase/osumare-landing-page/tree/main/src/assets). Only visual assets were sourced from those locations. The frontend implementation was written independently. Osumare branding and testimonial material come from the supplied design. Illustrations include [Storyset by Freepik](https://storyset.com/illustration/directing-the-arrow-up/cuate).

Montserrat and Open Sans are included under the SIL Open Font License. See the license files in `assets/`. [Unslop](https://github.com/heydamir/unslop) is by Damir Sokolovsky.
