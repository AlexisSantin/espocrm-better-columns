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

/**
 * Adds preferences to the Preferences layout below the theme (the User Interface block), one
 * per row, in the given order: the first one in the free cell of the row below the theme, else
 * on a row of its own. Without a theme field, they go in a block of their own at the end.
 *
 * @param {Object[]} layout Panels of a record layout.
 * @param {string[]} names The preference fields.
 * @return {boolean} Whether a field was added.
 */
export function insertFields(layout, names) {
    if (!Array.isArray(layout) || !Array.isArray(names)) {
        return false;
    }

    const isCell = (cell, name) => !!cell && typeof cell === 'object' && cell.name === name;
    const hasCell = (row, name) => Array.isArray(row) && row.some(cell => isCell(cell, name));
    const isInLayout = name => layout.some(panel => (panel.rows || []).some(row => hasCell(row, name)));

    const missing = names.filter(name => !isInLayout(name));

    if (missing.length === 0) {
        return false;
    }

    for (const panel of layout) {
        const rows = panel.rows || [];
        let index = rows.findIndex(row => hasCell(row, 'theme'));

        if (index === -1) {
            continue;
        }

        for (const name of missing) {
            const next = rows[index + 1];

            // EspoCRM 10.1 leaves the first cell of that row free (Record Content Width is on the right).
            if (Array.isArray(next) && next.length === 2 && next[0] === false) {
                next[0] = {name: name};
            } else {
                rows.splice(index + 1, 0, [{name: name}, false]);
            }

            index++;
        }

        return true;
    }

    layout.push({rows: missing.map(name => [{name: name}, false])});

    return true;
}
