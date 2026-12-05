# Models

This folder is intentionally empty of 3D model files.

The tooth in the Treatments section is generated at runtime with Three.js:
a lathe-based crown with cusp deformation and two procedurally swept roots.
Keeping it procedural avoids a model download, keeps the repository small, and
lets the scene respond to the treatment tabs without an external asset.

If you replace it with a real `.glb` or `.gltf` model, load it with
`GLTFLoader` from the Three.js addons and keep a visible fallback for devices
without WebGL.
