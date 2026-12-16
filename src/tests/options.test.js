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
import test from 'node:test';

import {
    getDefault,
    getDefaultSettings,
    getUserOptionList,
    getValue,
    isEnabled,
    isOn,
    isUserEditable,
    toStoredValue,
} from '../files/client/custom/modules/better-columns/src/utils/options.js';

/** Settings or preferences holding the given values. */
const store = (values = {}) => ({get: name => values[name]});

const OPTIONS = ['betterColumnsActive', 'betterColumnsScrollHints'];

test('options keep their usual behaviour while nothing is set', () => {
    for (const name of OPTIONS) {
        assert.equal(getDefault(store(), name), true, name);
        assert.equal(isUserEditable(store(), name), true, name);
        assert.equal(isOn(store(), store(), name), true, name);
    }
});

test('the switch is the existing betterColumnsEnabled setting', () => {
    assert.equal(isEnabled(store()), true);
    assert.equal(isEnabled(store({betterColumnsEnabled: false})), false);
    assert.equal(isOn(store({betterColumnsEnabled: false}), store(), 'betterColumnsActive'), false);
});

test('a user without a choice follows the administrator', () => {
    const config = store({betterColumnsScrollHints: false});

    assert.equal(getValue(config, store(), 'betterColumnsScrollHints'), false);
    assert.equal(getValue(config, store({betterColumnsScrollHints: null}), 'betterColumnsScrollHints'), false);
    assert.equal(getValue(config, null, 'betterColumnsScrollHints'), false);
});

test('a user choice applies while users may change the option', () => {
    assert.equal(getValue(store(), store({betterColumnsActive: false}), 'betterColumnsActive'), false);
    assert.equal(getValue(store({betterColumnsScrollHints: false}), store({betterColumnsScrollHints: true}), 'betterColumnsScrollHints'), true);
});

test('a user choice is ignored once users may no longer change the option', () => {
    const config = store({betterColumnsActive: true, betterColumnsActiveUserEditable: false});

    assert.equal(getValue(config, store({betterColumnsActive: false}), 'betterColumnsActive'), true);
});

test('a value the option does not allow falls back to the default', () => {
    assert.equal(getDefault(store({betterColumnsActive: 'off'}), 'betterColumnsActive'), true);
    assert.equal(getValue(store(), store({betterColumnsScrollHints: 0}), 'betterColumnsScrollHints'), true);
});

test('users see the options the administrator lets them change, in order', () => {
    assert.deepEqual(getUserOptionList(store()), OPTIONS);
    assert.deepEqual(getUserOptionList(store({betterColumnsActiveUserEditable: false})), ['betterColumnsScrollHints']);
    assert.deepEqual(getUserOptionList(store({betterColumnsEnabled: false})), []);
});

test('a choice equal to the administrator value is not stored', () => {
    assert.equal(toStoredValue(store(), 'betterColumnsActive', true), null);
    assert.equal(toStoredValue(store(), 'betterColumnsActive', false), false);
    assert.equal(toStoredValue(store({betterColumnsScrollHints: false}), 'betterColumnsScrollHints', false), null);
});

test('the administration page starts the options from the usual behaviour', () => {
    assert.deepEqual(getDefaultSettings(), {
        betterColumnsActive: true,
        betterColumnsActiveUserEditable: true,
        betterColumnsScrollHints: true,
        betterColumnsScrollHintsUserEditable: true,
    });
});
