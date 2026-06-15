import { Controller } from '@hotwired/stimulus';

/**
 * Accessibility fixes for Symfony UX Autocomplete (Tom Select).
 *
 * Place this controller BEFORE symfony--ux-autocomplete--autocomplete in data-controller
 * so it connects first and can listen for the autocomplete:connect event.
 *
 * Fixes:
 *  1. Remove (×) buttons are keyboard-focusable; ARIA live region announces add/remove.
 *  2. Blur clears internal search state so re-focusing shows the full unfiltered list.
 *  3. First ArrowDown after focus seeds the activeOption so keyboard navigation works.
 *  4. Tab on a field whose text exactly matches an option auto-selects that option.
 */
export default class extends Controller {
    #liveRegion = null;

    // Arrow field so `this` is bound and it can be used as a removeable listener reference.
    #onAutocompleteConnect = (event) => {
        const ts = event.detail?.tomSelect;
        if (!ts) return;

        this.#setupLiveRegion(ts);
        this.#fixClearButton(ts);
        this.#fixBlurBehavior(ts);
        this.#fixArrowKeys(ts);
        this.#fixTabSelection(ts);
    };

    connect() {
        this.element.addEventListener('autocomplete:connect', this.#onAutocompleteConnect);
    }

    disconnect() {
        this.element.removeEventListener('autocomplete:connect', this.#onAutocompleteConnect);
        this.#liveRegion?.remove();
        this.#liveRegion = null;
    }

    // Fix 1: ARIA live region + focusable remove buttons
    #setupLiveRegion(ts) {
        this.#liveRegion?.remove();

        const region = document.createElement('div');
        region.setAttribute('role', 'status');
        region.setAttribute('aria-live', 'polite');
        region.setAttribute('aria-atomic', 'true');
        region.className = 'visually-hidden';
        this.element.after(region);
        this.#liveRegion = region;

        ts.on('item_add', (_val, item) => {
            const label = item?.textContent?.trim() ?? 'Item';
            // Clear then re-set to force re-announcement even if text is identical
            region.textContent = '';
            requestAnimationFrame(() => { region.textContent = `${label} added`; });
            this.#makeRemoveButtonsFocusable(ts);
        });

        ts.on('item_remove', () => {
            region.textContent = '';
            requestAnimationFrame(() => { region.textContent = 'Item removed'; });
        });

        this.#makeRemoveButtonsFocusable(ts);
    }

    #makeRemoveButtonsFocusable(ts) {
        ts.control.querySelectorAll('.remove').forEach((btn) => {
            if (btn.dataset.a11ySetup) return;
            btn.dataset.a11ySetup = '1';
            btn.setAttribute('tabindex', '0');
            btn.setAttribute('role', 'button');
            btn.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    btn.click();
                    // btn is removed from the DOM after click; return focus to the input
                    ts.control_input.focus();
                }
            });
        });
    }

    // clear_button plugin: add keyboard activation (Enter/Space) — plugin only wires click
    #fixClearButton(ts) {
        const clearBtn = ts.control.querySelector('.clear-button');
        if (!clearBtn) return;
        clearBtn.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                clearBtn.click();
                ts.control_input.focus();
            }
        });
    }

    // Fix 2: clear search state on blur so re-focusing shows the full list
    #fixBlurBehavior(ts) {
        // Remote fields manage their own option cache via the load() function;
        // calling refreshOptions on them triggers onType('') which clears that cache.
        const isRemote = typeof ts.settings.load === 'function';

        ts.on('blur', () => {
            if (!ts.control_input.value) return;
            ts.setTextboxValue('');
            ts.clearActiveOption();
            if (!isRemote) ts.refreshOptions(false);
        });
    }

    // Fix 3: first ArrowDown/Up seeds activeOption so keyboard navigation works
    #fixArrowKeys(ts) {
        ts.control_input.addEventListener('keydown', (e) => {
            if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
            if (!ts.isOpen) ts.open();
            if (!ts.activeOption) {
                const first = ts.dropdown_content.querySelector('[data-selectable]');
                if (first) {
                    ts.setActiveOption(first);
                    e.preventDefault();
                }
            }
        });
    }

    // Fix 4: Tab selects the highlighted option (or an exact text match if none is highlighted)
    #fixTabSelection(ts) {
        ts.control_input.addEventListener('keydown', (e) => {
            if (e.key !== 'Tab') return;
            if (!ts.isOpen) return;

            const query = ts.control_input.value.trim().toLowerCase();
            if (!query) return;

            // Only select if the typed text is an exact match for an option label.
            // This covers both the auto-highlighted case and the no-highlight fallback.
            const match = Object.entries(ts.options).find(
                ([, opt]) => (opt.text ?? opt.label ?? '').toLowerCase() === query,
            );

            if (!match) {
                ts.setTextboxValue('');
                return;
            }

            const valueToSelect = match[0];

            e.preventDefault();
            ts.addItem(valueToSelect);
            ts.setTextboxValue('');
            ts.close();

            // Move focus to the next tabbable element
            const tabbable = Array.from(document.querySelectorAll(
                'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),'
                + 'textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',
            )).filter((el) => el.offsetParent !== null && !el.closest('[aria-hidden="true"]'));

            const idx = tabbable.indexOf(ts.control_input);
            tabbable[idx + 1]?.focus();
        });
    }
}
