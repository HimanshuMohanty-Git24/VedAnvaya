"""Neo4j-backed Mythic & Superhero Power Profiles for Vedic Devatās.

Stores each deity's cross-mythology & superhero power mapping (Greek Mythology, Marvel,
DC, and their Combined Fusion Roop) directly on ``:Devata`` nodes in Neo4j alongside the
deity's name, with explicit low-cost ``primitive`` vs priced ``combination`` runtime modes
and 3D superhero-grade blazing color schemes.
"""

from __future__ import annotations

import json
from typing import Any, Literal

from vedagraph.api.errors import NotFoundError
from vedagraph.api.repositories.neo4j_repository import Neo4jRepository

RuntimeMode = Literal["combination", "greek", "marvel", "dc"]

PRIMITIVE_COST_USD = 0.002
COMBINATION_COST_USD = 0.008


def _curated_profiles() -> dict[str, dict[str, Any]]:
    return {
        "VG:DEVATA:INDRAH": {
            "roop_tagline": "Sovereign of the Living Vajra · Storm-Breaker of Cosmic Waters",
            "world_brief": (
                "Indra is the high-voltage champion of the Vedic cosmos — a fearless storm-king "
                "who wields the forged Vajra (adamantine lightning), shatters drought-dragons like "
                "Vṛtra to liberate trapped rivers, and drinks Soma to amplify his strength to "
                "planetary scale."
            ),
            "color_scheme": {
                "scheme_name": "Vajra-Cobalt & Arc-Gold",
                "inspiration": "Thor Stormbreaker × Iron Man Arc Reactor",
                "primary_hex": "#1d4ed8",
                "secondary_hex": "#f59e0b",
                "accent_hex": "#38bdf8",
                "glow_oklch": "oklch(0.76 0.19 235)",
                "bg_gradient": (
                    "radial-gradient(ellipse 80% 65% at 62% 18%, rgba(56,189,248,0.42), transparent 62%), "
                    "radial-gradient(ellipse 65% 55% at 24% 32%, rgba(245,158,11,0.34), transparent 65%), "
                    "linear-gradient(165deg, #07122a 0%, #0b1c3d 48%, #090b12 100%)"
                ),
            },
            "primitives": {
                "greek": {
                    "archetype": "Zeus (King of Olympus)",
                    "domain": "Sky Sovereignty & Thunderbolt",
                    "superpower": "Atmospheric Dominion & Cosmic Lightning",
                    "summary": "Rules the sky pantheon, commands thunderbolts, and overthrows primordial serpents (Typhon ↔ Vṛtra).",
                    "palette_hex": "#38bdf8",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
                "marvel": {
                    "archetype": "Thor Odinson × Iron Man (Arc-Vajra)",
                    "domain": "Forged Lightning Weaponry & Storm Warfare",
                    "superpower": "Mighty Vajra Shockwave & Reactor-Grade Surge",
                    "summary": "Combines Thor's sky-splitting storm hammer with Iron Man's blinding arc-energy discharge and tactical dominance.",
                    "palette_hex": "#60a5fa",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
                "dc": {
                    "archetype": "Shazam × Black Adam",
                    "domain": "Living Lightning Transformation",
                    "superpower": "Instant Thunder-Strike Augmentation (Soma-Surge)",
                    "summary": "Channels raw celestial lightning through his own body, multiplying courage, velocity, and thunderous impact.",
                    "palette_hex": "#fbbf24",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
            },
            "combination": {
                "fusion_title": "Zeus × Thor × Shazam — The Vajra Sovereign",
                "signature_roop": "Blazing sapphire-and-gold storm sovereign levitating amid fractured monsoon clouds, Vajra crackling with twin arc-lightning arcs.",
                "peak_superpower": "Vajra-Shatter: splits mountain-sized barriers and unleashes ninety-nine rivers of energy in one strike.",
                "cosmic_weapon": "Vajra (Adamantine Thunderbolt) · Chariot of Golden Bay Steeds (Harī)",
                "summary": "Fuses Zeus's throne of the skies, Thor's storm-breaker might, and Shazam's living lightning into the quintessential Vedic warrior-king who turns fear into liberation.",
                "power_stats": [
                    {"label": "Thunder Output", "value": 99},
                    {"label": "Battle Valor", "value": 97},
                    {"label": "Cosmic Reach", "value": 94},
                    {"label": "Liberation Force", "value": 98},
                ],
                "cost_tier": "combination",
                "runtime_cost_usd": COMBINATION_COST_USD,
            },
            "roop_prompt": (
                "Cinematic 3D blazing superhero-grade mythological depiction of Vedic Lord Indra at peak superpower, "
                "cobalt-sapphire and molten arc-gold armor aura, wielding the blazing golden Vajra thunderbolt, "
                "splitting storm clouds with electric cyan lightning bolts, dramatic rim lighting, no text"
            ),
        },
        "VG:DEVATA:AGNIH": {
            "roop_tagline": "The Immortal Solar-Forge · Bridge Between Earth & Cosmos",
            "world_brief": (
                "Agni is the blazing living fire of the universe — hearth flame, lightning spark, "
                "and stellar furnace all at once. He is the universal messenger who transforms "
                "offerings into cosmic light and burns away darkness with seven-tongued precision."
            ),
            "color_scheme": {
                "scheme_name": "Mark-85 Crimson & Molten-Gold",
                "inspiration": "Iron Man Crimson-Gold × Human Torch Supernova",
                "primary_hex": "#dc2626",
                "secondary_hex": "#f59e0b",
                "accent_hex": "#fb923c",
                "glow_oklch": "oklch(0.74 0.21 38)",
                "bg_gradient": (
                    "radial-gradient(ellipse 75% 60% at 58% 20%, rgba(251,146,60,0.46), transparent 60%), "
                    "radial-gradient(ellipse 60% 55% at 25% 30%, rgba(220,38,38,0.44), transparent 65%), "
                    "linear-gradient(165deg, #240706 0%, #3a0d0a 46%, #100807 100%)"
                ),
            },
            "primitives": {
                "greek": {
                    "archetype": "Hephaestus × Prometheus",
                    "domain": "Divine Forge & Sacred Fire-Bringer",
                    "superpower": "Alchemical Flame & Civilization Spark",
                    "summary": "Unites the master celestial smith with the titan who gifted divine fire to humanity.",
                    "palette_hex": "#fb923c",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
                "marvel": {
                    "archetype": "Human Torch × Iron Man × Doctor Strange",
                    "domain": "Supernova Plasma & Dimensional Conduit",
                    "superpower": "Seven-Tongued Solar Portal & Plasma Flight",
                    "summary": "Blazes like Johnny Storm in crimson-gold Iron Man radiance while opening interdimensional ritual portals like Strange.",
                    "palette_hex": "#ef4444",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
                "dc": {
                    "archetype": "Firestorm (Nuclear Transmutation)",
                    "domain": "Matter-to-Energy Transmutation",
                    "superpower": "Molecular Sacred Ignition",
                    "summary": "Transmutes physical offerings into pure photonic energy that reaches every realm instantly.",
                    "palette_hex": "#f59e0b",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
            },
            "combination": {
                "fusion_title": "Prometheus × Iron Man × Firestorm — The Living Conduit",
                "signature_roop": "Blazing crimson-and-molten-gold solar entity wreathed in seven spiraling plasma tongues, bridging earth and heaven.",
                "peak_superpower": "Saptajihvā Nova: instantaneously transmutes matter into light and opens a direct channel to every cosmic intelligence.",
                "cosmic_weapon": "Seven-Tongued Flame · Flaming Spear (Śakti) · Ram Vāhana",
                "summary": "Combines Prometheus's gift of fire, Iron Man's crimson-gold reactor brilliance, and Firestorm's atomic transmutation into the ever-present cosmic messenger.",
                "power_stats": [
                    {"label": "Thermal Nova", "value": 99},
                    {"label": "Transmutation", "value": 98},
                    {"label": "Omnipresence", "value": 96},
                    {"label": "Wisdom Light", "value": 95},
                ],
                "cost_tier": "combination",
                "runtime_cost_usd": COMBINATION_COST_USD,
            },
            "roop_prompt": (
                "Cinematic 3D blazing superhero-grade mythological depiction of Vedic Lord Agni at peak superpower, "
                "crimson and molten-gold radiant energy armor, seven spiraling ribbons of solar plasma fire, "
                "interdimensional golden embers rising into a dark starry cosmos, dramatic rim lighting, no text"
            ),
        },
        "VG:DEVATA:VAYUH": {
            "roop_tagline": "Lord of Hyper-Velocity · The Unseen Breath of the Universe",
            "world_brief": (
                "Vāyu is pure kinetic force — the first to reach the Soma, faster than thought, "
                "powering both the gentle breath of life (Prāṇa) and planetary super-cyclones."
            ),
            "color_scheme": {
                "scheme_name": "Speed-Force Scarlet & Cyclone-Cyan",
                "inspiration": "The Flash Speed-Force × Quicksilver Gale",
                "primary_hex": "#e11d48",
                "secondary_hex": "#06b6d4",
                "accent_hex": "#fde047",
                "glow_oklch": "oklch(0.78 0.17 195)",
                "bg_gradient": (
                    "radial-gradient(ellipse 80% 60% at 65% 22%, rgba(6,182,212,0.42), transparent 60%), "
                    "radial-gradient(ellipse 60% 50% at 22% 35%, rgba(225,29,72,0.38), transparent 62%), "
                    "linear-gradient(165deg, #061822 0%, #1d0c1c 48%, #080b10 100%)"
                ),
            },
            "primitives": {
                "greek": {
                    "archetype": "Aeolus × Hermes",
                    "domain": "Master of Winds & Winged Speed",
                    "superpower": "Supersonic Gale & Swift Messenger",
                    "summary": "Commands all directional winds while moving faster than mortal sight.",
                    "palette_hex": "#22d3ee",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
                "marvel": {
                    "archetype": "Quicksilver × Storm",
                    "domain": "Hyper-Kinetic Cyclone",
                    "superpower": "Mach-10 Slipstream & Atmospheric Vortex",
                    "summary": "Races ahead of lightning itself while bending barometric pressure at will.",
                    "palette_hex": "#38bdf8",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
                "dc": {
                    "archetype": "The Flash (Speed Force) × Red Tornado",
                    "domain": "Pure Kinetic Forcefield",
                    "superpower": "Speed-Force Slipstream & Prāṇa Resonance",
                    "summary": "Channels Flash-level velocity trails with gale-force wind manipulation.",
                    "palette_hex": "#f43f5e",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
            },
            "combination": {
                "fusion_title": "Hermes × Quicksilver × The Flash — The Prāṇa Speedster",
                "signature_roop": "Blazing scarlet-and-cyan kinetic silhouette streaking across a thousand-steed slipstream vortex.",
                "peak_superpower": "Prāṇa-Slipstream: arrives first anywhere in creation and animates every living breath.",
                "cosmic_weapon": "Chariot of a Thousand Swift Steeds · Atmospheric Shock-Vortex",
                "summary": "Merges Hermes's swiftness, Quicksilver's shockwaves, and The Flash's Speed Force into the unstoppable breath of the cosmos.",
                "power_stats": [
                    {"label": "Hyper-Velocity", "value": 100},
                    {"label": "Kinetic Gale", "value": 97},
                    {"label": "Vitality (Prāṇa)", "value": 99},
                    {"label": "Agility", "value": 99},
                ],
                "cost_tier": "combination",
                "runtime_cost_usd": COMBINATION_COST_USD,
            },
            "roop_prompt": (
                "Cinematic 3D blazing superhero-grade mythological depiction of Vedic Lord Vayu at peak superpower, "
                "The Flash inspired crimson-gold speed trails fused with luminous cyan cyclone ribbons, "
                "streaking through high-altitude clouds at hyper-velocity, dramatic rim lighting, no text"
            ),
        },
        "VG:DEVATA:SURYAH": {
            "roop_tagline": "The All-Seeing Solar Dynamo · Charioteer of Seven Light-Rays",
            "world_brief": (
                "Sūrya is the blazing eye of the cosmos — the star-engine driving time, truth, "
                "and life across all worlds on a single-wheeled golden chariot drawn by seven "
                "spectral steeds."
            ),
            "color_scheme": {
                "scheme_name": "Solar-Rāma Saffron & Helios-Gold",
                "inspiration": "Rāma Solar Dynasty × Superman Prime Solar Core",
                "primary_hex": "#f59e0b",
                "secondary_hex": "#ea580c",
                "accent_hex": "#fef08a",
                "glow_oklch": "oklch(0.84 0.19 75)",
                "bg_gradient": (
                    "radial-gradient(ellipse 80% 62% at 50% 18%, rgba(254,240,138,0.44), transparent 58%), "
                    "radial-gradient(ellipse 68% 58% at 50% 35%, rgba(234,88,12,0.42), transparent 68%), "
                    "linear-gradient(165deg, #271204 0%, #3b1906 46%, #0f0a05 100%)"
                ),
            },
            "primitives": {
                "greek": {
                    "archetype": "Helios × Apollo",
                    "domain": "Solar Chariot & All-Seeing Radiance",
                    "superpower": "Photonic Omniscience & Dawn Ignition",
                    "summary": "Drives the blazing chariot of the sun across heaven, witnessing every deed below.",
                    "palette_hex": "#fbbf24",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
                "marvel": {
                    "archetype": "Sentry × Captain Marvel (Binary)",
                    "domain": "Million-Sun Photonic Core",
                    "superpower": "Stellar Corona Discharge & Cosmic Flight",
                    "summary": "Radiates the power of exploding stars, incinerating shadows across the galaxy.",
                    "palette_hex": "#f97316",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
                "dc": {
                    "archetype": "Superman (Solar Prime)",
                    "domain": "Infinite Yellow-Sun Empowerment",
                    "superpower": "Helios-Beam & Planetary Illumination",
                    "summary": "Embodies the literal yellow-sun source that powers Superman's invulnerability and vision.",
                    "palette_hex": "#facc15",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
            },
            "combination": {
                "fusion_title": "Helios × Captain Marvel × Superman — The Solar Sovereign",
                "signature_roop": "Blazing saffron-and-white-gold solar sovereign standing inside a halo of seven spectral light beams.",
                "peak_superpower": "Sapta-Raśmi Corona: banishes all darkness, disease, and illusion across three worlds.",
                "cosmic_weapon": "Seven-Steed Solar Chariot · Blazing Corona Halo",
                "summary": "Combines Helios's sky chariot, Binary's stellar fire, and Superman's yellow-sun core into the radiant ancestor of the Sūryavaṃśa (Rāma's solar lineage).",
                "power_stats": [
                    {"label": "Solar Radiance", "value": 100},
                    {"label": "Cosmic Sight", "value": 98},
                    {"label": "Vital Healing", "value": 96},
                    {"label": "Time Order", "value": 95},
                ],
                "cost_tier": "combination",
                "runtime_cost_usd": COMBINATION_COST_USD,
            },
            "roop_prompt": (
                "Cinematic 3D blazing superhero-grade mythological depiction of Vedic Lord Surya at peak superpower, "
                "saffron-gold and white-hot solar corona halo, seven spectral rays of light erupting behind a radiant golden chariot, "
                "dramatic solar flare lighting, no text"
            ),
        },
        "VG:DEVATA:VARUNAH": {
            "roop_tagline": "Architect of Cosmic Law (Ṛta) · Lord of Deep Oceans & Stars",
            "world_brief": (
                "Varuṇa is the cosmic sovereign who engineered the orbit of the sun, carved river "
                "channels, and upholds Ṛta — the unbreakable physics and moral order of the universe."
            ),
            "color_scheme": {
                "scheme_name": "Abyssal-Sapphire & Ṛta-Cyan",
                "inspiration": "Aquaman Abyssal Gold × Doctor Fate Cosmic Order",
                "primary_hex": "#0369a1",
                "secondary_hex": "#14b8a6",
                "accent_hex": "#67e8f9",
                "glow_oklch": "oklch(0.75 0.16 210)",
                "bg_gradient": (
                    "radial-gradient(ellipse 80% 60% at 50% 20%, rgba(20,184,166,0.38), transparent 60%), "
                    "radial-gradient(ellipse 65% 55% at 25% 40%, rgba(3,105,161,0.45), transparent 66%), "
                    "linear-gradient(165deg, #04131f 0%, #072235 50%, #05090e 100%)"
                ),
            },
            "primitives": {
                "greek": {
                    "archetype": "Poseidon × Themis",
                    "domain": "Oceanic Depth & Cosmic Justice",
                    "superpower": "Tidal Sovereignty & Unbreakable Binding",
                    "summary": "Commands the cosmic waters while enforcing the eternal decrees of natural law.",
                    "palette_hex": "#14b8a6",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
                "marvel": {
                    "archetype": "Namor × The Living Tribunal",
                    "domain": "Oceanic Force & Universal Balance",
                    "superpower": "Astral Surveillance & Cosmic Law Binding",
                    "summary": "Pairs oceanic majesty with a thousand-eyed cosmic overseer who keeps reality balanced.",
                    "palette_hex": "#0ea5e9",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
                "dc": {
                    "archetype": "Aquaman × Doctor Fate",
                    "domain": "Hydro-Sovereignty & Arcane Order",
                    "superpower": "Pāśa (Cosmic Noose) & Planetary Hydro-Control",
                    "summary": "Commands the deep seas and weaves golden sigils of cosmic order like Doctor Fate.",
                    "palette_hex": "#2dd4bf",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
            },
            "combination": {
                "fusion_title": "Poseidon × Living Tribunal × Doctor Fate — Keeper of Ṛta",
                "signature_roop": "Deep-sapphire and luminous-teal cosmic sovereign crowned with starry constellations and golden Pāśa rings.",
                "peak_superpower": "Ṛta-Pāśa: locks chaotic forces into cosmic harmony across oceans and orbital trajectories.",
                "cosmic_weapon": "Pāśa (Golden Noose of Cosmic Law) · Makara Vāhana",
                "summary": "Synthesizes Poseidon's ocean command, Living Tribunal's cosmic oversight, and Doctor Fate's golden order into the guardian of universal truth.",
                "power_stats": [
                    {"label": "Cosmic Law", "value": 100},
                    {"label": "Oceanic Power", "value": 97},
                    {"label": "Omniscience", "value": 98},
                    {"label": "Gravity/Orbit", "value": 95},
                ],
                "cost_tier": "combination",
                "runtime_cost_usd": COMBINATION_COST_USD,
            },
            "roop_prompt": (
                "Cinematic 3D blazing superhero-grade mythological depiction of Vedic Lord Varuna at peak superpower, "
                "abyssal sapphire and bioluminescent teal cosmic armor, floating golden orbital rings of cosmic law "
                "above bioluminescent ocean waves and starlight, dramatic rim lighting, no text"
            ),
        },
        "VG:DEVATA:VISNUH": {
            "roop_tagline": "The Three-Stride Cosmic Preserver · Sustainer of All Dimensions",
            "world_brief": (
                "Viṣṇu measures out the entire universe in three titanic strides (Trivikrama), "
                "holding space-time open so life can flourish — the cosmic preserver whose solar "
                "lineage manifests in Rāma and Kṛṣṇa."
            ),
            "color_scheme": {
                "scheme_name": "Rāma-Indigo & Sudarśana-Gold",
                "inspiration": "Rāma Royal Indigo-Gold × Silver Surfer Cosmic Power",
                "primary_hex": "#4338ca",
                "secondary_hex": "#f59e0b",
                "accent_hex": "#a78bfa",
                "glow_oklch": "oklch(0.74 0.19 280)",
                "bg_gradient": (
                    "radial-gradient(ellipse 80% 60% at 55% 20%, rgba(167,139,250,0.38), transparent 60%), "
                    "radial-gradient(ellipse 65% 55% at 30% 35%, rgba(245,158,11,0.36), transparent 64%), "
                    "linear-gradient(165deg, #0d0926 0%, #1b1448 48%, #090812 100%)"
                ),
            },
            "primitives": {
                "greek": {
                    "archetype": "Atlas × Apollo (Cosmic Preserver)",
                    "domain": "Spatial Expansion & Sky-Pillar Sustenance",
                    "superpower": "Three-Stride Dimensional Spanning",
                    "summary": "Holds open the vault of heaven and measures all realms with luminous precision.",
                    "palette_hex": "#818cf8",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
                "marvel": {
                    "archetype": "Silver Surfer × Doctor Strange",
                    "domain": "Power Cosmic & Multiversal Preservation",
                    "superpower": "Trivikrama Warp-Stride & Disc of Time",
                    "summary": "Crosses galaxies in three steps while safeguarding the timeline from collapse.",
                    "palette_hex": "#a78bfa",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
                "dc": {
                    "archetype": "Superman Prime × The Flash (Dimensional)",
                    "domain": "Unstoppable Preservation & Cosmic Scale",
                    "superpower": "Omnipresent Rescue & Golden Radiance",
                    "summary": "Steps across dimensions in a heartbeat to restore Dharma whenever balance fails.",
                    "palette_hex": "#fbbf24",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
            },
            "combination": {
                "fusion_title": "Atlas × Silver Surfer × Superman — The Trivikrama Preserver",
                "signature_roop": "Deep royal-indigo and blazing-gold cosmic guardian striding across three galaxies with a spinning golden solar disc.",
                "peak_superpower": "Trivikrama Stride: spans earth, atmosphere, and highest heaven in three steps to stabilize reality.",
                "cosmic_weapon": "Three Cosmic Strides · Blazing Solar Disc · Garuḍa Wings",
                "summary": "Fuses Atlas's world-holding strength, Silver Surfer's Power Cosmic, and Superman's protective resolve into the timeless preserver (source of Rāma).",
                "power_stats": [
                    {"label": "Cosmic Scale", "value": 100},
                    {"label": "Preservation", "value": 100},
                    {"label": "Dimensional Speed", "value": 98},
                    {"label": "Dharma Shield", "value": 99},
                ],
                "cost_tier": "combination",
                "runtime_cost_usd": COMBINATION_COST_USD,
            },
            "roop_prompt": (
                "Cinematic 3D blazing superhero-grade mythological depiction of Vedic Lord Vishnu Trivikrama at peak superpower, "
                "deep cosmic indigo and radiant solar-gold aura like Rama and Silver Surfer, striding across starry nebula clouds "
                "with a blazing golden solar disc behind him, dramatic rim lighting, no text"
            ),
        },
        "VG:DEVATA:RUDRAH": {
            "roop_tagline": "The Fierce Storm-Archer · Master of Wild Lightning & Healing",
            "world_brief": (
                "Rudra is the untamed storm-deity of the mountains — terrifying with his unerring "
                "lightning bow, yet revered as the supreme physician (Bhiṣaktama) who holds a "
                "thousand cosmic remedies."
            ),
            "color_scheme": {
                "scheme_name": "Storm-Obsidian & Plasma-Violet",
                "inspiration": "Thor Stormbreaker × Black Panther Kinetic Violet",
                "primary_hex": "#7c3aed",
                "secondary_hex": "#f97316",
                "accent_hex": "#c4b5fd",
                "glow_oklch": "oklch(0.72 0.22 300)",
                "bg_gradient": (
                    "radial-gradient(ellipse 80% 60% at 58% 20%, rgba(124,58,237,0.44), transparent 60%), "
                    "radial-gradient(ellipse 62% 52% at 24% 34%, rgba(249,115,22,0.34), transparent 64%), "
                    "linear-gradient(165deg, #130824 0%, #200d38 48%, #0a080f 100%)"
                ),
            },
            "primitives": {
                "greek": {
                    "archetype": "Apollo (Archer-Healer) × Ares",
                    "domain": "Fierce Arrows & Divine Medicine",
                    "superpower": "Dual Strike — Lightning Arrow & Thousand Herbs",
                    "summary": "Can unleash devastating storm-bolts or instantaneously cure any affliction.",
                    "palette_hex": "#c4b5fd",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
                "marvel": {
                    "archetype": "Black Panther (Kinetic Surge) × Wolverine",
                    "domain": "Primal Mountain Storm & Cellular Healing",
                    "superpower": "Plasma-Violet Shockwave & Supreme Regeneration",
                    "summary": "Channels roaring kinetic energy while mastering cellular and herbal restoration.",
                    "palette_hex": "#a855f7",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
                "dc": {
                    "archetype": "Green Arrow (Cosmic) × Swamp Thing",
                    "domain": "Unerring Aim & Botanical Remedy",
                    "superpower": "Pināka Lightning-Bow & Living Forest Cure",
                    "summary": "Never misses a target from mountain peaks, yet commands every healing herb on earth.",
                    "palette_hex": "#fb923c",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
            },
            "combination": {
                "fusion_title": "Apollo × Black Panther × Swamp Thing — The Storm Physician",
                "signature_roop": "Plasma-violet and ember-copper storm archer drawing a lightning bow atop Himalayan thunderheads.",
                "peak_superpower": "Pināka-Bheṣaja: shatters corruption with one bolt and heals the faithful with a thousand remedies.",
                "cosmic_weapon": "Pināka (Storm-Bow) · Thousand Herbal Remedies (Jālāṣa)",
                "summary": "Unites fierce storm destruction with supreme restorative medicine — the Vedic root of Śiva.",
                "power_stats": [
                    {"label": "Storm Strike", "value": 99},
                    {"label": "Supreme Healing", "value": 98},
                    {"label": "Fierce Aura", "value": 100},
                    {"label": "Precision Aim", "value": 97},
                ],
                "cost_tier": "combination",
                "runtime_cost_usd": COMBINATION_COST_USD,
            },
            "roop_prompt": (
                "Cinematic 3D blazing superhero-grade mythological depiction of Vedic Lord Rudra at peak superpower, "
                "plasma-violet and molten-copper storm energy, drawing a blazing bow of lightning atop dark mountain peaks, "
                "luminous healing emerald sparks swirling around the storm, dramatic rim lighting, no text"
            ),
        },
        "VG:DEVATA:SOMAH": {
            "roop_tagline": "The Lunar Elixir Sovereign · Amplifier of Gods & Poets",
            "world_brief": (
                "Soma is the luminous golden-emerald elixir of immortality and inspiration — the "
                "cosmic power-core that supercharges Indra for battle, awakens poetic vision, "
                "and governs the moon and living flora."
            ),
            "color_scheme": {
                "scheme_name": "Elixir-Emerald & Moon-Gold",
                "inspiration": "Green Lantern Will-Light × Doctor Strange Astral",
                "primary_hex": "#10b981",
                "secondary_hex": "#fbbf24",
                "accent_hex": "#6ee7b7",
                "glow_oklch": "oklch(0.78 0.17 155)",
                "bg_gradient": (
                    "radial-gradient(ellipse 80% 60% at 55% 22%, rgba(16,185,129,0.4), transparent 60%), "
                    "radial-gradient(ellipse 65% 55% at 28% 36%, rgba(251,191,36,0.34), transparent 64%), "
                    "linear-gradient(165deg, #051c14 0%, #0b2c20 48%, #070d0a 100%)"
                ),
            },
            "primitives": {
                "greek": {
                    "archetype": "Dionysus × Selene",
                    "domain": "Sacred Nectar & Lunar Illumination",
                    "superpower": "Ecstatic Inspiration & Immortal Vigor",
                    "summary": "Channels divine nectar (Ambrosia) and moonlight that awakens fearless ecstasy.",
                    "palette_hex": "#34d399",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
                "marvel": {
                    "archetype": "Doctor Strange (Astral) × Captain America (Super-Serum)",
                    "domain": "Cosmic Power-Amplifier & Vision",
                    "superpower": "Pavamāna Overdrive & Astral Clarity",
                    "summary": "Acts as both the ultimate divine power-amplifier for heroes and the key to astral vision.",
                    "palette_hex": "#10b981",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
                "dc": {
                    "archetype": "Green Lantern (Emerald Energy)",
                    "domain": "Luminous Emerald Construct & Will",
                    "superpower": "Golden-Green Elixir Surge",
                    "summary": "Radiates pure emerald-gold energy that fuels courage, clarity, and immortality.",
                    "palette_hex": "#6ee7b7",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
            },
            "combination": {
                "fusion_title": "Ambrosia × Astral Strange × Green Lantern — The Cosmic Elixir",
                "signature_roop": "Luminous emerald-and-liquid-gold lunar sovereign surrounded by cascading streams of starlight nectar.",
                "peak_superpower": "Pavamāna Surge: amplifies every allied deity's peak output and unlocks immortal poetic clarity.",
                "cosmic_weapon": "Luminous Elixir Stream · Lunar Crescent Aura",
                "summary": "Combines mythic ambrosia, astral illumination, and emerald willpower into the fuel of the entire Vedic pantheon.",
                "power_stats": [
                    {"label": "Power Boost", "value": 100},
                    {"label": "Astral Vision", "value": 98},
                    {"label": "Immortality", "value": 99},
                    {"label": "Harmony", "value": 95},
                ],
                "cost_tier": "combination",
                "runtime_cost_usd": COMBINATION_COST_USD,
            },
            "roop_prompt": (
                "Cinematic 3D blazing superhero-grade mythological depiction of Vedic Lord Soma at peak superpower, "
                "luminous emerald-green and liquid-gold celestial aura, swirling streams of glowing nectar and moonlit mist, "
                "dramatic rim lighting, no text"
            ),
        },
        "VG:DEVATA:SAVITA": {
            "roop_tagline": "The Golden Impeller · Igniter of Mind & Cosmic Motion",
            "world_brief": (
                "Savitṛ is the golden-handed solar impeller invoked in the Gāyatrī Mantra — "
                "the radiant force that wakes every creature, sets the cosmos in motion, and "
                "ignites human intelligence."
            ),
            "color_scheme": {
                "scheme_name": "Gāyatrī-Gold & Dawn-Amber",
                "inspiration": "Iron Man Golden Avenger × Superman Dawn",
                "primary_hex": "#eab308",
                "secondary_hex": "#f97316",
                "accent_hex": "#fef08a",
                "glow_oklch": "oklch(0.86 0.18 82)",
                "bg_gradient": (
                    "radial-gradient(ellipse 80% 60% at 50% 20%, rgba(234,179,8,0.44), transparent 60%), "
                    "radial-gradient(ellipse 65% 55% at 30% 35%, rgba(249,115,22,0.34), transparent 64%), "
                    "linear-gradient(165deg, #211504 0%, #332007 48%, #0d0a06 100%)"
                ),
            },
            "primitives": {
                "greek": {
                    "archetype": "Apollo × Athena (Illuminated Mind)",
                    "domain": "Golden Solar Impulse & Intellect",
                    "superpower": "Gāyatrī Mind-Ignition",
                    "summary": "Merges solar radiance with razor-sharp cognitive awakening.",
                    "palette_hex": "#fde047",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
                "marvel": {
                    "archetype": "Adam Warlock × Professor X (Solar)",
                    "domain": "Golden Quantum Awakening",
                    "superpower": "Golden-Handed Psychic Impulse",
                    "summary": "Radiates golden cosmic energy that activates higher consciousness across worlds.",
                    "palette_hex": "#facc15",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
                "dc": {
                    "archetype": "Doctor Fate × Shazam (Wisdom of Solomon)",
                    "domain": "Divine Illumination & Protective Ward",
                    "superpower": "Hiraṇyahasta (Golden-Handed Ward)",
                    "summary": "Drives off shadows with outstretched golden hands while blessing intellect.",
                    "palette_hex": "#f59e0b",
                    "cost_tier": "primitive",
                    "runtime_cost_usd": PRIMITIVE_COST_USD,
                },
            },
            "combination": {
                "fusion_title": "Apollo × Adam Warlock × Doctor Fate — The Golden Impeller",
                "signature_roop": "Blazing golden-handed solar sovereign raising luminous arms that ignite a dawn wave of pure intelligence.",
                "peak_superpower": "Bhargo-Impulse: awakens the cosmos at dawn and supercharges human wisdom.",
                "cosmic_weapon": "Golden Hands (Hiraṇyahasta) · Golden Solar Chariot",
                "summary": "Unites solar awakening, golden cosmic energy, and radiant intellect into the impeller of the Gāyatrī.",
                "power_stats": [
                    {"label": "Mind Ignition", "value": 100},
                    {"label": "Solar Impulse", "value": 98},
                    {"label": "Shadow Ward", "value": 96},
                    {"label": "Cosmic Rhythm", "value": 97},
                ],
                "cost_tier": "combination",
                "runtime_cost_usd": COMBINATION_COST_USD,
            },
            "roop_prompt": (
                "Cinematic 3D blazing superhero-grade mythological depiction of Vedic Lord Savitr at peak superpower, "
                "radiant molten-gold outstretched hands projecting beams of dawn light across a starry horizon, "
                "golden solar rings, dramatic rim lighting, no text"
            ),
        },
    }


def _synthesize_for_any_devata(
    entity_key: str,
    display_label: str,
    sanskrit_name: str,
    short_description: str,
    axes: list[str],
) -> dict[str, Any]:
    """Deterministic axis-driven mythic profile for any of the 157+ Vedic Devatās."""
    axis_set = {a.upper() for a in axes}
    name = display_label or sanskrit_name or entity_key.split(":")[-1].title()

    if "SOLAR" in axis_set or "DAWN_TIME" in axis_set:
        scheme = {
            "scheme_name": "Solar-Saffron & Dawn-Gold",
            "inspiration": "Rāma Solar Aura × Captain Marvel",
            "primary_hex": "#f59e0b",
            "secondary_hex": "#ea580c",
            "accent_hex": "#fef08a",
            "glow_oklch": "oklch(0.84 0.18 74)",
            "bg_gradient": (
                "radial-gradient(ellipse 75% 60% at 55% 20%, rgba(251,191,36,0.42), transparent 60%), "
                "radial-gradient(ellipse 60% 50% at 25% 35%, rgba(234,88,12,0.34), transparent 64%), "
                "linear-gradient(165deg, #241205 0%, #331908 48%, #0e0a06 100%)"
            ),
        }
        greek = ("Apollo / Eos", "Radiant Light & Dawn", "Photonic Awakening", "#fbbf24")
        marvel = ("Captain Marvel × Sentry", "Stellar Corona", "Solar Flare Surge", "#f97316")
        dc = ("Superman × Starfire", "Solar Absorption", "Luminous Horizon Beam", "#facc15")
    elif "AQUATIC" in axis_set or "GUARDIAN_OF_ORDER" in axis_set:
        scheme = {
            "scheme_name": "Abyssal-Sapphire & Ṛta-Teal",
            "inspiration": "Aquaman × Doctor Fate",
            "primary_hex": "#0284c7",
            "secondary_hex": "#14b8a6",
            "accent_hex": "#67e8f9",
            "glow_oklch": "oklch(0.76 0.16 208)",
            "bg_gradient": (
                "radial-gradient(ellipse 75% 60% at 55% 20%, rgba(20,184,166,0.38), transparent 60%), "
                "radial-gradient(ellipse 60% 50% at 25% 35%, rgba(2,132,199,0.4), transparent 64%), "
                "linear-gradient(165deg, #041521 0%, #092638 48%, #060a0f 100%)"
            ),
        }
        greek = ("Poseidon / Themis", "Cosmic Waters & Order", "Tidal Harmony", "#2dd4bf")
        marvel = ("Namor × Doctor Strange", "Hydro-Cosmic Shield", "Current Command", "#38bdf8")
        dc = ("Aquaman × Mera", "Oceanic Force", "Purifying Surge", "#22d3ee")
    elif "WARRIOR" in axis_set or "ATMOSPHERIC" in axis_set:
        scheme = {
            "scheme_name": "Storm-Cobalt & Arc-Gold",
            "inspiration": "Thor × The Flash Lightning",
            "primary_hex": "#2563eb",
            "secondary_hex": "#f59e0b",
            "accent_hex": "#60a5fa",
            "glow_oklch": "oklch(0.75 0.19 240)",
            "bg_gradient": (
                "radial-gradient(ellipse 75% 60% at 58% 20%, rgba(96,165,250,0.4), transparent 60%), "
                "radial-gradient(ellipse 60% 50% at 24% 34%, rgba(245,158,11,0.32), transparent 64%), "
                "linear-gradient(165deg, #081229 0%, #102044 48%, #080b12 100%)"
            ),
        }
        greek = ("Zeus / Athena", "Sky-Storm & Battle Strategy", "Thunderclap Advance", "#60a5fa")
        marvel = ("Thor × Storm", "Atmospheric Tempest", "Sky-Splitting Charge", "#38bdf8")
        dc = ("Shazam × Wonder Woman", "Heroic Lightning", "Unbreakable Vanguard", "#fbbf24")
    elif "SPEECH" in axis_set or "PRIESTLY" in axis_set or "HEALER" in axis_set:
        scheme = {
            "scheme_name": "Mantra-Violet & Emerald-Gold",
            "inspiration": "Doctor Strange × Green Lantern",
            "primary_hex": "#7c3aed",
            "secondary_hex": "#10b981",
            "accent_hex": "#e9d5ff",
            "glow_oklch": "oklch(0.76 0.18 292)",
            "bg_gradient": (
                "radial-gradient(ellipse 75% 60% at 55% 20%, rgba(124,58,237,0.4), transparent 60%), "
                "radial-gradient(ellipse 60% 50% at 26% 36%, rgba(16,185,129,0.32), transparent 64%), "
                "linear-gradient(165deg, #120822 0%, #1d1036 48%, #090810 100%)"
            ),
        }
        greek = ("Athena / Asclepius", "Sacred Speech & Restoration", "Resonant Invocation", "#c084fc")
        marvel = ("Doctor Strange × Scarlet Witch", "Reality-Shaping Word", "Mantra Construct", "#a855f7")
        dc = ("Zatanna × Doctor Fate", "Spoken Arcane Order", "Harmonic Renewal", "#34d399")
    else:
        scheme = {
            "scheme_name": "Crimson-Gold & Astral-Ember",
            "inspiration": "Iron Man Mark-85 × Rāma Radiance",
            "primary_hex": "#b91c1c",
            "secondary_hex": "#eab308",
            "accent_hex": "#fde68a",
            "glow_oklch": "oklch(0.78 0.17 55)",
            "bg_gradient": (
                "radial-gradient(ellipse 75% 60% at 55% 20%, rgba(234,179,8,0.38), transparent 60%), "
                "radial-gradient(ellipse 60% 50% at 26% 35%, rgba(185,28,28,0.38), transparent 64%), "
                "linear-gradient(165deg, #1f0907 0%, #30110c 48%, #0d0908 100%)"
            ),
        }
        greek = ("Olympian Archetype", "Cosmic Force", "Mythic Sovereignty", "#f59e0b")
        marvel = ("Iron Man × Cosmic Avenger", "Radiant Energy Core", "Blazing Roop Field", "#ef4444")
        dc = ("Superman × Green Lantern", "Celestial Power", "Unwavering Radiance", "#facc15")

    brief = (
        short_description.strip()
        if short_description and short_description.strip()
        else f"{name} is a radiant Vedic cosmic force whose power manifests across nature, mantra, and heroic action."
    )
    axes_text = ", ".join(a.replace("_", " ").title() for a in axes[:3]) or "Cosmic Force"
    return {
        "roop_tagline": f"{name} · {axes_text}",
        "world_brief": brief,
        "color_scheme": scheme,
        "primitives": {
            "greek": {
                "archetype": greek[0],
                "domain": greek[1],
                "superpower": greek[2],
                "summary": f"Greek mythic mirror of {name}, channeling {greek[1].lower()} at full celestial scale.",
                "palette_hex": greek[3],
                "cost_tier": "primitive",
                "runtime_cost_usd": PRIMITIVE_COST_USD,
            },
            "marvel": {
                "archetype": marvel[0],
                "domain": marvel[1],
                "superpower": marvel[2],
                "summary": f"Marvel kinetic equivalent of {name}, projecting {marvel[2].lower()} in luminous 3D combat aura.",
                "palette_hex": marvel[3],
                "cost_tier": "primitive",
                "runtime_cost_usd": PRIMITIVE_COST_USD,
            },
            "dc": {
                "archetype": dc[0],
                "domain": dc[1],
                "superpower": dc[2],
                "summary": f"DC superhero counterpart of {name}, embodying {dc[1].lower()} for the modern imagination.",
                "palette_hex": dc[3],
                "cost_tier": "primitive",
                "runtime_cost_usd": PRIMITIVE_COST_USD,
            },
        },
        "combination": {
            "fusion_title": f"{greek[0]} × {marvel[0]} × {dc[0]} — {name}",
            "signature_roop": f"Blazing {scheme['scheme_name']} manifestation of {name} radiating peak {axes_text.lower()} energy.",
            "peak_superpower": f"{greek[2]} fused with {marvel[2]} and {dc[2]}.",
            "cosmic_weapon": f"Radiant {axes_text} Aura",
            "summary": f"Combines Greek, Marvel, and DC hero primitives to show {name} at peak cosmic superpower for readers worldwide.",
            "power_stats": [
                {"label": "Cosmic Power", "value": 94},
                {"label": "Aura Radiance", "value": 92},
                {"label": "Mythic Impact", "value": 95},
                {"label": "Harmony", "value": 91},
            ],
            "cost_tier": "combination",
            "runtime_cost_usd": COMBINATION_COST_USD,
        },
        "roop_prompt": (
            f"Cinematic 3D blazing superhero-grade mythological depiction of Vedic deity {name} at peak superpower, "
            f"{scheme['scheme_name']} luminous energy aura ({scheme['primary_hex']} and {scheme['secondary_hex']}), "
            f"representing {axes_text.lower()}, dramatic rim lighting, no text"
        ),
    }


def build_profile_document(
    entity_key: str,
    display_label: str,
    sanskrit_name: str,
    short_description: str,
    axes: list[str],
) -> dict[str, Any]:
    curated = _curated_profiles().get(entity_key)
    base = (
        curated
        if curated is not None
        else _synthesize_for_any_devata(
            entity_key, display_label, sanskrit_name, short_description, axes
        )
    )
    return {
        "entity_key": entity_key,
        "deity_name": display_label or sanskrit_name or entity_key,
        "sanskrit_name": sanskrit_name or display_label or entity_key,
        "storage": "neo4j",
        **base,
    }


def get_or_seed_mythic_profile(
    repository: Neo4jRepository,
    entity_key: str,
    mode: RuntimeMode = "combination",
) -> dict[str, Any]:
    """Read a Devatā's mythic profile from Neo4j, seeding & persisting it if absent."""
    row = repository.run_one(
        """
        MATCH (d:Devata {entity_key: $entity_key})
        RETURN d.entity_key AS entity_key,
               d.display_label AS display_label,
               coalesce(d.preferred_label, d.label_iast, d.display_label) AS sanskrit_name,
               coalesce(d.short_description, '') AS short_description,
               coalesce(d.axes, []) AS axes,
               d.mythic_profile_json AS mythic_profile_json
        """,
        entity_key=entity_key,
    )
    if row is None:
        raise NotFoundError(f"Deity '{entity_key}' not found in Neo4j.")

    raw_json = row.get("mythic_profile_json")
    profile: dict[str, Any]
    if isinstance(raw_json, str) and raw_json.strip():
        try:
            profile = json.loads(raw_json)
        except json.JSONDecodeError:
            profile = build_profile_document(
                entity_key=row["entity_key"],
                display_label=row.get("display_label") or "",
                sanskrit_name=row.get("sanskrit_name") or "",
                short_description=row.get("short_description") or "",
                axes=list(row.get("axes") or []),
            )
    else:
        profile = build_profile_document(
            entity_key=row["entity_key"],
            display_label=row.get("display_label") or "",
            sanskrit_name=row.get("sanskrit_name") or "",
            short_description=row.get("short_description") or "",
            axes=list(row.get("axes") or []),
        )
        scheme = profile["color_scheme"]
        repository.run_one(
            """
            MATCH (d:Devata {entity_key: $entity_key})
            SET d.mythic_profile_json = $mythic_profile_json,
                d.hero_palette_primary = $primary_hex,
                d.hero_palette_secondary = $secondary_hex,
                d.hero_palette_glow = $glow_oklch,
                d.roop_tagline = $roop_tagline
            RETURN d.entity_key AS entity_key
            """,
            entity_key=entity_key,
            mythic_profile_json=json.dumps(profile, ensure_ascii=False),
            primary_hex=scheme["primary_hex"],
            secondary_hex=scheme["secondary_hex"],
            glow_oklch=scheme["glow_oklch"],
            roop_tagline=profile["roop_tagline"],
        )

    active_cost = (
        COMBINATION_COST_USD if mode == "combination" else PRIMITIVE_COST_USD
    )
    return {
        **profile,
        "selected_mode": mode,
        "selected_tier": "combination" if mode == "combination" else "primitive",
        "selected_runtime_cost_usd": active_cost,
        "pricing": {
            "primitive_usd": PRIMITIVE_COST_USD,
            "combination_usd": COMBINATION_COST_USD,
        },
    }


def seed_all_devatas_in_neo4j(repository: Neo4jRepository) -> int:
    """Persist mythic power profiles & 3D color schemes onto all `:Devata` nodes in Neo4j."""
    rows = repository.run(
        """
        MATCH (d:Devata)
        WHERE d.is_deity = true
        RETURN d.entity_key AS entity_key,
               coalesce(d.display_label, '') AS display_label,
               coalesce(d.preferred_label, d.label_iast, d.display_label, '') AS sanskrit_name,
               coalesce(d.short_description, '') AS short_description,
               coalesce(d.axes, []) AS axes
        """
    )
    count = 0
    for row in rows:
        ek = row["entity_key"]
        if not ek:
            continue
        profile = build_profile_document(
            entity_key=ek,
            display_label=row["display_label"],
            sanskrit_name=row["sanskrit_name"],
            short_description=row["short_description"],
            axes=list(row["axes"] or []),
        )
        scheme = profile["color_scheme"]
        repository.run_one(
            """
            MATCH (d:Devata {entity_key: $entity_key})
            SET d.mythic_profile_json = $mythic_profile_json,
                d.hero_palette_primary = $primary_hex,
                d.hero_palette_secondary = $secondary_hex,
                d.hero_palette_glow = $glow_oklch,
                d.roop_tagline = $roop_tagline
            RETURN d.entity_key AS entity_key
            """,
            entity_key=ek,
            mythic_profile_json=json.dumps(profile, ensure_ascii=False),
            primary_hex=scheme["primary_hex"],
            secondary_hex=scheme["secondary_hex"],
            glow_oklch=scheme["glow_oklch"],
            roop_tagline=profile["roop_tagline"],
        )
        count += 1
    return count
