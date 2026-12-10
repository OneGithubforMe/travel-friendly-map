/* Site settings. Everything here is optional; leave a value empty to switch that feature off.
 *
 * formEndpoint: where the "notify me" and "ask for a city" forms send their data
 *   (for example a Formspree form URL like "https://formspree.io/f/xxxxxxx").
 *   Empty = the forms are hidden, because GitHub Pages cannot receive form data itself.
 * contactEmail: shown in the footer so people can report mistakes on a map. Empty = hidden.
 * siteUrl: the site's full address, like "https://lookabout.example/". Used only when building, for the
 *   link-preview pictures of each city page. The GitHub workflow can pass it instead (repository variable SITE_URL).
 * goatcounterCode: your GoatCounter site code (from https://www.goatcounter.com) to count
 *   page views and downloads without cookies. Empty = no analytics.
 * gaMeasurementId: your Google Analytics 4 measurement ID, like "G-ABC123XYZ" (Admin > Data streams > your web stream).
 *   Counts page views plus these events: map_download (city, file), picture_open, style_vote (city, choice),
 *   search_miss (search_term) and ask_city (city). Google Analytics sets cookies. Empty = off.
 */
window.LOOKABOUT_CONFIG = {
  formEndpoint: "",
  contactEmail: "",
  goatcounterCode: "",
  gaMeasurementId: "",
  siteUrl: ""
};
