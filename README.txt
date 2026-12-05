LILY OF KIRA — UPDATED 3D-STYLE WEBSITE

WHAT'S UPDATED
- More polished blush, beige and mauve visual design.
- 3D-styled bouquet display with perspective, soft halo, rings and shadows.
- Scroll progress gently tilts the complete bouquet and moves through the five supplied bouquet variations.
- Pointer movement adds a subtle interactive tilt on desktop.
- Bouquet remains fully arranged; there is no flower opening, blooming or assembly.
- Five supplied WebP images are included in /images.
- Responsive mobile navigation and layout.
- Existing customer catalog and local admin product editor retained.

RUN IT
1. Extract this ZIP.
2. Open the extracted folder in VS Code.
3. Open index.html with Live Server (recommended).
4. Try scrolling through the hero section and moving your mouse over the bouquet stage.
5. Customer catalog: click "See as customer".
6. Local demo admin: click "Owner / admin".

DEMO LOGIN — LOCAL TEST ONLY
Username: owner
Password: lily123
Change DEMO_USERNAME and DEMO_PASSWORD in app.js for local testing only.

IMAGE FILES
images/f1.webp through images/f5.webp are already included.
Use these exact paths when editing product image fields.

IMPORTANT ABOUT THE 3D EFFECT
The five uploaded files are different bouquet/wrapper designs from a similar front-facing view,
not five different camera angles of one bouquet. This version creates a 3D-style showcase using
CSS perspective, scroll-driven tilt, pointer movement and image crossfades. It is not a true
volumetric 3D model. A physically accurate full rotation needs a GLB/GLTF bouquet model or
multiple views of the same bouquet.

SECURITY
This is still a front-end prototype. The demo credentials are visible in JavaScript and product
data is stored in localStorage. Do not deploy this as a secure owner portal yet. Before public
launch, connect Firebase Authentication, Firestore and Firebase Storage, and configure
Firestore Security Rules. Public users should only be able to read published catalog fields.
