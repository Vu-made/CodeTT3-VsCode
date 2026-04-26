import * as assert from 'assert';
import * as vscode from 'vscode';

suite('Extension Test Suite', () => {
	vscode.window.showInformationMessage('Start all tests.');

	function sumToN(n: number): number {
		return (n * (n + 1)) / 2;
	}

	test('Sum from 1 to n', () => {
		assert.strictEqual(sumToN(1), 1);
		assert.strictEqual(sumToN(5), 15);
		assert.strictEqual(sumToN(10), 55);
	});
});