/******************************************************************************
 * Hayati AI
 * config.js
 *
 * Zentrale Konfiguration
 ******************************************************************************/

export class Config {

    constructor() {

        this.app = {
            name: "Hayati AI",
            version: "0.1.0",
            debug: true,
            language: "de"
        };

        this.company = {
            name: "Pflegeservice Hayat",
            city: "Ulm",
            phone: "0731 14399946",
            email: "info@pflegeservice-hayat.de"
        };

    }

    get(key) {
        return this.app[key];
    }

}
