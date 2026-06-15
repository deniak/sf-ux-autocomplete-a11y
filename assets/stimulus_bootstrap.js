import { startStimulusApp } from '@symfony/stimulus-bundle';
import AccessibleAutocompleteController from './controllers/accessible_autocomplete_controller.js';

const app = startStimulusApp();
app.register('accessible-autocomplete', AccessibleAutocompleteController);
