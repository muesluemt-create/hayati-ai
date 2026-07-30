/******************************************************************************
 * Hayati AI
 *
 * app.js
 *
 * Einstiegspunkt der Anwendung
 ******************************************************************************/

import { Config } from "./config/config.js";
import { Chat } from "./core/chat.js";
import { Search } from "./core/search.js";
import { Memory } from "./core/memory.js";
import { Response } from "./core/response.js";
import { Knowledge } from "./knowledge/knowledge.js";

class HayatiApplication {

    constructor() {

        this.config = new Config();

        this.chat = new Chat();

        this.search = new Search();

        this.memory = new Memory();

        this.response = new Response();

        this.knowledge = new Knowledge();

    }

    start() {

        console.log("");

        console.log("===================================");

        console.log(" Hayati AI");

        console.log(" Version 0.1.0");

        console.log("===================================");

        console.log("");

        console.log("Application started.");

    }

}

document.addEventListener(

    "DOMContentLoaded",

    () => {

        const app = new HayatiApplication();

        app.start();

    }

);
