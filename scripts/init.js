// scripts/init.js
import { Lesson1HBApp } from "./lesson1-app.js";

Hooks.once("init", () => {
  globalThis.Lesson1HBApp = Lesson1HBApp;
  console.log("lesson-handlebars | Lesson1HBApp registered");
});


