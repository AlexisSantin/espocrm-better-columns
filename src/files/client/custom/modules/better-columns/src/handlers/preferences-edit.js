/************************************************************************
 * This file is part of Better Columns for EspoCRM.
 *
 * Copyright (C) 2026 Alexis SANTIN
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 ************************************************************************/

import {insertFields} from 'better-columns:utils/preferences-layout';
import {getUserOptionList} from 'better-columns:utils/options';

/**
 * Preferences: adds the Better Columns options the administrator lets users change to the User
 * Interface block, below the theme. Nothing is added when Better Columns is off.
 *
 * The fields are inserted into EspoCRM's own layout of the page instead of replacing it, so the
 * page keeps what a later EspoCRM version adds to it. If anything fails, the page stays as
 * EspoCRM made it.
 */
export default class BetterColumnsPreferencesHandler {

    /**
     * @param {import('views/record/edit').default} view
     */
    constructor(view) {
        this.view = view;
    }

    process() {
        const view = /** @type {Object.<string, *>} */ this.view;

        try {
            const names = getUserOptionList(view.getConfig());

            if (names.length === 0) {
                return;
            }

            if (view.detailLayout) {
                // The layout was read before this handler ran (it was cached): the fields are
                // built again, before the page is first shown.
                const layout = Espo.Utils.cloneDeep(view.detailLayout);

                if (!insertFields(layout, names)) {
                    return;
                }

                view.detailLayout = layout;
                view.gridLayout = null;
                // EspoCRM fills these lists each time it builds the form, without emptying them:
                // each extension that builds it again would add a copy of the tabs.
                view.middlePanelDefs = {};
                view.middlePanelDefsList = [];
                view.createMiddleView();

                return;
            }

            const modify = view.modifyDetailLayout.bind(view);

            view.hasModifyDetailLayout = true;

            view.modifyDetailLayout = layout => {
                modify(layout);
                insertFields(layout, names);
            };
        } catch (e) {
            console.warn('Better Columns: the preferences could not be added to the page.', e);
        }
    }
}
