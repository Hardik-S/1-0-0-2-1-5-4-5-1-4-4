import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function loadScriptWithStoredValue(storedValue) {
    let removedKey = null;
    const script = readFileSync(new URL('./script.js', import.meta.url), 'utf8');
    const noopElement = {
        classList: { add() {}, remove() {} },
        querySelector() {
            return { textContent: '' };
        },
        addEventListener() {},
        appendChild() {},
        dataset: {},
        style: {},
    };

    const context = {
        console: {
            error: console.error,
            log: console.log,
            warn() {},
        },
        setTimeout,
        document: {
            getElementById() {
                return noopElement;
            },
            querySelector() {
                return noopElement;
            },
            querySelectorAll() {
                return [];
            },
            addEventListener() {},
            createElement() {
                return noopElement;
            },
        },
        localStorage: {
            getItem(key) {
                assert.equal(key, 'advent_unlocked');
                return storedValue;
            },
            setItem() {},
            removeItem(key) {
                removedKey = key;
            },
        },
        window: {},
    };

    vm.createContext(context);
    vm.runInContext(script, context, { filename: 'script.js' });

    return { context, getRemovedKey: () => removedKey };
}

{
    const { context, getRemovedKey } = loadScriptWithStoredValue('not json');

    assert.deepEqual(Array.from(context.getUnlockedData()), []);
    assert.equal(getRemovedKey(), 'advent_unlocked');
}

{
    const { context, getRemovedKey } = loadScriptWithStoredValue('"day1surprise1"');

    assert.deepEqual(Array.from(context.getUnlockedData()), []);
    assert.equal(getRemovedKey(), 'advent_unlocked');
}

{
    const { context, getRemovedKey } = loadScriptWithStoredValue('["day1surprise1"]');

    assert.deepEqual(Array.from(context.getUnlockedData()), ['day1surprise1']);
    assert.equal(getRemovedKey(), null);
}
