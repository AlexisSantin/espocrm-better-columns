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

import assert from 'node:assert/strict';
import {test} from 'node:test';

import {insertFields} from '../files/client/custom/modules/better-columns/src/utils/preferences-layout.js';

const names = rows => rows.map(row => row.map(cell => cell ? cell.name : null));
const BOTH = ['betterColumnsActive', 'betterColumnsScrollHints'];

test('adds the preferences on rows of their own below the theme, in order', () => {
    const layout = [
        {rows: [[{name: 'language'}, false]]},
        {tabBreak: true, rows: [[{name: 'theme'}, {name: 'pageContentWidth'}], [{name: 'other'}, false]]},
    ];

    assert.equal(insertFields(layout, BOTH), true);
    assert.deepEqual(names(layout[1].rows), [
        ['theme', 'pageContentWidth'],
        ['betterColumnsActive', null],
        ['betterColumnsScrollHints', null],
        ['other', null],
    ]);
});

test('takes the free cell of the row below the theme for the first one', () => {
    const layout = [{rows: [[{name: 'theme'}, {name: 'pageContentWidth'}], [false, {name: 'recordContentWidth'}]]}];

    assert.equal(insertFields(layout, BOTH), true);
    assert.deepEqual(names(layout[0].rows), [
        ['theme', 'pageContentWidth'],
        ['betterColumnsActive', 'recordContentWidth'],
        ['betterColumnsScrollHints', null],
    ]);
});

test('adds only the given preferences', () => {
    const layout = [{rows: [[{name: 'theme'}, false]]}];

    assert.equal(insertFields(layout, ['betterColumnsScrollHints']), true);
    assert.deepEqual(names(layout[0].rows), [['theme', null], ['betterColumnsScrollHints', null]]);
});

test('adds each one only once', () => {
    const layout = [{rows: [[{name: 'theme'}, false]]}];

    insertFields(layout, BOTH);

    assert.equal(insertFields(layout, BOTH), false);
    assert.equal(layout[0].rows.length, 3);
});

test('adds a block of its own when there is no theme field', () => {
    const layout = [{rows: [[{name: 'language'}, false]]}];

    assert.equal(insertFields(layout, BOTH), true);
    assert.deepEqual(names(layout[1].rows), [['betterColumnsActive', null], ['betterColumnsScrollHints', null]]);
});

test('adds nothing without preferences', () => {
    const layout = [{rows: [[{name: 'theme'}, false]]}];

    assert.equal(insertFields(layout, []), false);
    assert.equal(layout[0].rows.length, 1);
});

test('ignores a layout that is not a list', () => {
    assert.equal(insertFields(null, BOTH), false);
});
