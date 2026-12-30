/**
 * The gallery's categories, and which theme is in which
 *
 * Every theme is in exactly one, by its file name without `.json`. A new theme
 * goes into this list too: validate.js reminds you, and until then the gallery
 * shows it under "All" alone.
 */

const CATEGORIES = {
  // Little or nothing moves, and the colors come first
  Calm: `amethyst chalk emerald frosted_glass gemstone_glow ledger obsidian rose_pine ruby sapphire stoneware`,
  // A place or a landscape to look at
  Scenic: `bioluminescence blue_lightning chongqing_fog_city four_seasons_desynced koi_pond lantern_festival
    lighthouse lumina_aurora midsummer night_train parallax_vista terraces`,
  // Pictures drawn in characters
  ASCII: `ascii_big_fish ascii_cloud_drift ascii_dragon ascii_fireflies ascii_hallows_eve ascii_honu_lagoon
    ascii_jellyfish ascii_koi_pond ascii_moonlit ascii_murmuration ascii_paper_boats ascii_reef ascii_revelation
    ascii_snow_village ascii_specter ascii_starry_night ascii_tree_of_life ascii_wallpapers_alpine_dawn
    ascii_wallpapers_aurora ascii_wallpapers_autumn_leaves ascii_wallpapers_bamboo_grove ascii_wallpapers_cloud_drift
    ascii_wallpapers_digital_rain ascii_wallpapers_ember_dunes ascii_wallpapers_fireflies ascii_wallpapers_honu_lagoon
    ascii_wallpapers_jellyfish ascii_wallpapers_koi_pond ascii_wallpapers_lava_lamp ascii_wallpapers_moonlit
    ascii_wallpapers_morning_tide ascii_wallpapers_night_rain ascii_wallpapers_paper_boats
    ascii_wallpapers_retro_sunset ascii_wallpapers_sakura ascii_wallpapers_sky_lanterns ascii_wallpapers_snowfall
    ascii_wallpapers_spiral_galaxy ascii_wallpapers_windy_meadow ascii_wonderland_syndrome`,
  // Old computers, consoles and neon
  Retro: `amber_command_1979 apollo_analogue_futurism entropy_data_storm matrix_rain neo_tactical_archive_01
    synthwave_1984 the_cyanotype windows_hotdog_stand`,
  // Shapes, light and color that move
  Abstract: `aether_nebula_flow astral_projection bio_digital_synthesis iridescent_liquid_glass
    kinetic_thermal_plasma_core molten_forge pink_hues project_singularity solar_flare sovereign
    toxic_nebula_smog_core`,
};

const LISTS = Object.entries(CATEGORIES).map(([name, files]) => [name, files.split(/\s+/)]);

/** The category of a theme's file, or null */
function categoryOf(file) {
  const stem = file.replace(/\.json$/, '');
  return (LISTS.find(([, files]) => files.includes(stem)) || [null])[0];
}

module.exports = { LISTS, categoryOf };
