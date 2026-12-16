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

import BoolFieldView from 'views/fields/bool';
import {getValue, toStoredValue} from 'better-columns:utils/options';

/**
 * A Better Columns option with a checkbox, in Preferences: the box shows the value that applies to
 * the user, the administrator's one until they choose another. Their choice is stored only when
 * it differs from the administrator's value, so that they keep following it otherwise.
 */
export default class BetterColumnsBoolOptionFieldView extends BoolFieldView {

    data() {
        const data = super.data();

        // The value always applies, set or not: the administrator's one when the user has none.
        data.valueIsSet = true;

        return data;
    }

    getValueForDisplay() {
        return getValue(this.getConfig(), this.model, this.name);
    }

    fetch() {
        const data = super.fetch();

        // Not shown (no box to read): what was stored stays as it is.
        if (typeof data[this.name] !== 'boolean') {
            return {[this.name]: this.model.get(this.name) ?? null};
        }

        data[this.name] = toStoredValue(this.getConfig(), this.name, data[this.name]);

        return data;
    }
}
