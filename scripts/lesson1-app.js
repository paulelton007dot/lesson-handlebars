// scripts/lesson1-app.js

// In v13, use the API namespace, not a bare global name.
const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/**
 * Lesson1HBApp
 * 
 * This class extends ApplicationV2 with HandlebarsApplicationMixin to create a window dialog.
 * 
 * FVTT LIFECYCLE:
 * 1. When you instantiate new Lesson1HBApp(), the constructor runs
 * 2. When render() is called (by you or FVTT), _prepareContext() generates data for the template
 * 3. FVTT's HandlebarsApplicationMixin passes that context to the Handlebars template
 * 4. The HTML is rendered and inserted into the DOM
 * 5. _attachPartListeners() is called to hook up event listeners to the new DOM elements
 * 6. The window appears and waits for user interaction
 */
export class Lesson1HBApp extends HandlebarsApplicationMixin(ApplicationV2) {
  /**
   * DEFAULT_OPTIONS
   * 
   * This static property tells FVTT how to configure this application window.
   * FVTT automatically reads this when creating the window.
   * 
   * - id: Unique identifier for this window (used in window registry, prevents duplicate windows)
   * - classes: CSS classes applied to the window for styling
   * - window: Configuration for the window chrome (title bar, close button, etc.)
   * - position: Initial size and position of the window
   */
  static DEFAULT_OPTIONS = {
    id: "lesson1-hb-app",
    classes: ["lesson1-hb-app"],
    window: { title: "Lesson 1 : Handlebars Basics", resizable: true },
    position: { width: 420, height: 520 }
  };

  /**
   * PARTS
   * 
   * This static property defines the template parts that make up your application.
   * FVTT uses this to know which Handlebars templates to load and render.
   * 
   * - "main": The key for this part (used to identify it in _attachPartListeners)
   * - template: Path to the Handlebars file FVTT will render
   * 
   * You can have multiple parts (e.g., "header", "body", "footer") - each renders separately.
   * Each part gets its own DOM element and listener attachment.
   */
  static PARTS = {
    main: {
      template: "modules/lesson-handlebars/templates/lesson1.hbs"
    }
  };

  /**
   * constructor(options)
   * 
   * Called once when you create a new instance: new Lesson1HBApp()
   * This runs BEFORE render() or any template rendering.
   * 
   * WHAT HAPPENS:
   * 1. super(options) calls ApplicationV2's constructor, which:
   *    - Registers the window in FVTT's window registry (using DEFAULT_OPTIONS.id)
   *    - Sets up the window chrome and positioning
   * 2. Initialize your custom properties (like _selectedName and _contacts)
   * 3. These properties are stored on the instance and persist until the window closes
   * 
   * WHY: Store mutable state here that changes as the user interacts (selections, filters, data).
   */
  constructor(options = {}) {
    console.log("constructor options:", options);
    super(options);
    this._selectedName = null;
    this._contacts = [
      { name: "Ambrosia Waxwing", tier: "Brass" },
      { name: "Baroness Karoline von Kassel", tier: "Gold" },
      { name: "Cox Flummery", tier: "Silver" }
    ];
  }

  /**
   * _prepareContext(options)
   * 
   * WHEN: Called automatically by HandlebarsApplicationMixin every time render() is called.
   * 
   * PURPOSE: Generate the data object that the Handlebars template will receive.
   * The object you return here becomes "this" in your .hbs file.
   * 
   * FLOW:
   * 1. You call this.render() (or FVTT calls it automatically)
   * 2. FVTT calls _prepareContext() to get the current state
   * 3. The returned object is passed to the Handlebars template
   * 4. The template renders with this data (accessible as {{selectedName}}, {{contacts}}, etc.)
   * 5. DOM is updated with the new HTML
   * 6. _attachPartListeners() is called to re-attach event listeners
   * 
   * WHY async: You can load data asynchronously here (from documents, APIs, etc.)
   * if needed in future lessons.
   */
  async _prepareContext(_options) {
    console.log("_prepareContext render options:", _options);
    return {
      selectedName: this._selectedName,
      contacts: this._contacts
    };
  }

  /**
   * _attachPartListeners(partId, html, options)
   * 
   * WHEN: Called automatically by FVTT after each render, once per PART.
   * In this case, it's called once with partId = "main" (matching your PARTS key).
   * 
   * PARAMETERS:
   * - partId: Which part is being rendered ("main" in this app)
   * - html: The DOM element containing the rendered template
   * - options: Additional render options
   * 
   * PURPOSE: Attach event listeners to interactive elements in the rendered HTML.
   * 
   * WHY THIS APPROACH:
   * 1. If you attached listeners in the constructor, they'd be lost on every re-render
   * 2. FVTT destroys and recreates the DOM each render cycle
   * 3. This method is called AFTER the new DOM is created, so listeners attach to the fresh HTML
   * 4. super._attachPartListeners() calls the parent class's registration logic
   * 
   * FLOW IN THIS CODE:
   * 1. Check if this is the "main" part (important if multiple parts exist)
   * 2. addEventListener listens for clicks on the entire HTML element
   * 3. ev.target.closest("[data-action]") searches up the DOM to find any element with data-action
   *    (This is event delegation - catches clicks on nested elements too)
   * 4. Extract the action name and element's data attributes
   * 5. Update internal state (_selectedName)
   * 6. Call this.render() to re-render with new data
   */
  _attachPartListeners(partId, html, options) {
    super._attachPartListeners(partId, html, options);
    // Only attach listeners to the "main" part. Multiple parts can exist, but we only react to main.
    if (partId !== "main") return;

    // Add a single click listener to the entire part container (event delegation).
    // This catches clicks on any nested element and bubbles up.
    html.addEventListener("click", (ev) => {
      // Traverse up the DOM tree to find the nearest element with a data-action attribute.
      // This lets you click on child elements (like spans inside buttons) and still catch the action.
      const el = ev.target.closest("[data-action]");
      if (!el) return; // No data-action attribute found, ignore this click.

      // Extract the action name from the data-action attribute (e.g., "selectContact" or "clearSelection").
      const action = el.dataset.action;
      
      // Handle the "selectContact" action - user clicked a contact to select it.
      if (action === "selectContact") {
        // Store the contact's name from the data-name attribute on the clicked element.
        this._selectedName = el.dataset.name ?? null;
        // Re-render the app so the selected state updates and _prepareContext() is called again.
        this.render();
      } 
      // Handle the "clearSelection" action - user clicked the clear button.
      else if (action === "clearSelection") {
        // Clear the selected name.
        this._selectedName = null;
        // Re-render to reflect the cleared selection.
        this.render();
      }
    });
  }
}
