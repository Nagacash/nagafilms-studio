// "Made with Naga" examples shown on each studio's first screen. Clicking one
// loads its prompt. All media is our own generation (no real people).
const STYLE = "Cinematic anime-influenced film still, deep black shadows, rain, neon reflections with a single lime-green accent light, shallow depth of field, fine film grain.";
const CLIP_STYLE = "Cinematic anime-influenced look, deep black shadows, rain, lime-green neon accent, fine film grain.";
const B = "/assets/showcase";

export const SHOWCASE_STILLS = [
  { id: "s1", type: "image", src: `${B}/still-01.jpg`, caption: "Hamburg alley", prompt: `A lone courier with a transparent umbrella walking through a narrow rain-soaked Hamburg alley at night, glowing lime-green neon sign above, wet cobblestones. ${STYLE}` },
  { id: "s2", type: "image", src: `${B}/still-02.jpg`, caption: "Neon portrait", prompt: `Portrait of a confident young woman with gold hoop earrings and wet black hair, rim-lit by lime-green neon from the side, rain-streaked window behind her. ${STYLE}` },
  { id: "s3", type: "image", src: `${B}/still-03.jpg`, caption: "Gold on slate", prompt: `Luxury product shot: a brushed gold bracelet resting on black slate, a thin lime-green light strip reflecting along its edge, water droplets, studio macro. ${STYLE}` },
  { id: "s4", type: "image", src: `${B}/still-04.jpg`, caption: "Captain at the window", prompt: `A weathered ship captain in a dark coat turning toward the camera at a rain-covered window, soft cold daylight, harbour cranes blurred outside. ${STYLE}` },
  { id: "s5", type: "image", src: `${B}/still-05.jpg`, caption: "Harbour, blue hour", prompt: `Aerial view of Hamburg harbour cranes and container stacks at blue hour, wet decks reflecting lime-green and white navigation lights, mist. ${STYLE}` },
  { id: "s6", type: "image", src: `${B}/still-06.jpg`, caption: "Coupe in the tunnel", prompt: `A matte-black retro-futuristic coupe parked in a wet concrete tunnel, long lime-green light streaks on the floor and walls, low camera angle. ${STYLE}` },
  { id: "s7", type: "image", src: `${B}/still-07.jpg`, caption: "Rooftop at dusk", prompt: `A lone figure standing on a rooftop at dusk overlooking a neon city in heavy rain, coat flapping in the wind, lime-green sign glow on the edge of the frame. ${STYLE}` },
  { id: "s8", type: "image", src: `${B}/still-08.jpg`, caption: "Sneaker, wet asphalt", prompt: `A white sneaker on wet black asphalt in a narrow alley, lime-green neon puddle reflection, macro product photography, drizzle. ${STYLE}` },
  { id: "s9", type: "image", src: `${B}/still-09.jpg`, caption: "Court and mural", prompt: `Three Black friends laughing on a sunlit city basketball court, one spinning the ball on a finger, colourful mural wall behind them, afternoon sun. Vibrant cinematic anime-influenced film still, warm golden-hour daylight, rich saturated colour, joyful good-vibes mood, subtle lime-green accent, shallow depth of field, fine film grain.` },
  { id: "s10", type: "image", src: `${B}/still-10.jpg`, caption: "Mural painter", prompt: `A young Latina woman with a big smile painting a vibrant mural on a brick wall, paint-splattered overalls with lime-green details, golden hour. Vibrant cinematic anime-influenced film still, warm golden-hour daylight, rich saturated colour, joyful good-vibes mood, subtle lime-green accent, shallow depth of field, fine film grain.` },
  { id: "s11", type: "image", src: `${B}/still-11.jpg`, caption: "Barbershop", prompt: `A Black barber giving a fresh fade to a smiling young man in a bright barbershop, warm light, mirrors, friendly banter, candid moment. Vibrant cinematic anime-influenced film still, warm golden-hour daylight, rich saturated colour, joyful good-vibes mood, subtle lime-green accent, shallow depth of field, fine film grain.` },
  { id: "s12", type: "image", src: `${B}/still-12.jpg`, caption: "Summer skate", prompt: `Latino and Black teenagers skateboarding down a sunny city street, one mid-ollie, laughing, street food truck and palm trees behind them, summer afternoon. Vibrant cinematic anime-influenced film still, warm golden-hour daylight, rich saturated colour, joyful good-vibes mood, subtle lime-green accent, shallow depth of field, fine film grain.` },
  { id: "s13", type: "image", src: `${B}/still-13.jpg`, caption: "Rooftop sunset", prompt: `A rooftop block party at sunset, friends dancing and sharing food, string lights turning on, city skyline glowing warm orange. Vibrant cinematic anime-influenced film still, warm golden-hour daylight, rich saturated colour, joyful good-vibes mood, subtle lime-green accent, shallow depth of field, fine film grain.` },
  { id: "s14", type: "image", src: `${B}/still-14.jpg`, caption: "Market morning", prompt: `A smiling Black woman with natural curls and gold earrings walking through a lively street market, fresh fruit stalls, warm morning sun, candid street photography. Vibrant cinematic anime-influenced film still, warm golden-hour daylight, rich saturated colour, joyful good-vibes mood, subtle lime-green accent, shallow depth of field, fine film grain.` },
];

export const SHOWCASE_CLIPS = [
  { id: "c1", type: "video", src: `${B}/clip-01.mp4`, poster: `${B}/still-01.jpg`, caption: "Alley dolly", prompt: `Slow dolly forward down a narrow rain-soaked Hamburg alley at night, a lone courier with a transparent umbrella walks away, lime-green neon sign flickers, rain falls, puddles ripple. ${CLIP_STYLE}` },
  { id: "c2", type: "video", src: `${B}/clip-02.mp4`, poster: `${B}/still-02.jpg`, caption: "Portrait turn", prompt: `Close-up of a woman with gold hoop earrings turning her head toward the camera, lime-green neon rim light, rain streaking down the window behind her. ${CLIP_STYLE}` },
  { id: "c3", type: "video", src: `${B}/clip-03.mp4`, poster: `${B}/still-03.jpg`, caption: "Bracelet orbit", prompt: `Slow orbit around a brushed gold bracelet on black slate, a lime-green light strip glides across its surface, water droplets shimmer. ${CLIP_STYLE}` },
  { id: "c4", type: "video", src: `${B}/clip-04.mp4`, poster: `${B}/still-05.jpg`, caption: "Harbour drift", prompt: `Aerial drift over Hamburg harbour cranes at blue hour, mist rolling across wet decks, lime-green and white navigation lights blink. ${CLIP_STYLE}` },
];

const FILM = "Photorealistic feature film still, 35mm, film grain, natural skin, no text.";
const film = (n, caption, scene) => ({ id: `f${n}`, type: "image", src: `${B}/film-${String(n).padStart(2, "0")}.jpg`, caption, prompt: `${scene} ${FILM}` });

export const FILM_STILLS = [
  film(1, "Opening night", "A young chef in a mustard apron rolls up the shutter of a tiny noodle bar on a rainy night, warm lantern light on wet cobblestones."),
  film(2, "First pot", "A young chef in a mustard apron lifts fresh noodles from a steaming pot inside a lantern-lit noodle bar, rain at the window."),
  film(3, "First customer", "Tight close-up of a young chef looking up with a warm smile, lantern light in her eyes, rain behind."),
  film(4, "First bowl", "Over the shoulder of an elderly customer, a young chef hands a steaming bowl across the counter, both smiling."),
  film(5, "Sunrise road", "A woman in a denim jacket relaxes by a vintage teal convertible on an empty desert highway at sunrise, anamorphic wide shot."),
  film(6, "Basement jazz", "An older trumpet player plays with eyes closed in a smoky basement club, amber spotlight, teal shadows."),
  film(7, "Night crossing", "A man under a clear umbrella crosses a rain-soaked street at night, magenta and cyan reflections, neo-noir."),
  film(9, "Night shift", "A friendly young chef in a white jacket and headband smiles at the camera in a warm, busy noodle bar."),
  film(8, "The lighthouse", "A grandfather and child in yellow raincoats by a lighthouse at stormy dusk, waves breaking, golden light on the horizon."),
  film(10, "Storm warning", "Aerial wide shot of a tall stone lighthouse in a black storm sea, a keeper in a yellow raincoat beside the lit lamp, lightning on the horizon."),
  film(11, "Lighting the lamp", "A lighthouse keeper in her sixties with silver braids and a yellow raincoat lights the great glass lamp while lightning strikes over the sea."),
];
