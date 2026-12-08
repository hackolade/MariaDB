const { test } = require('node:test');
const assert = require('node:assert');
const _ = require('lodash');
const {
	getModifyPkConstraintsScriptDtos,
} = require('../forward_engineering/alterScript/alterScriptHelpers/entityHelpers/primaryKeyHelper');

const properties = {
	a: { GUID: 'id-a', type: 'int' },
	b: { GUID: 'id-b', type: 'int' },
	c: { GUID: 'id-c', type: 'int' },
	d: { GUID: 'id-d', type: 'int' },
};

const getAddedPkColumns = compositePrimaryKey => {
	const addedColumns = [];
	const ddlProvider = {
		addPrimaryKey: (tableName, isParentActivated, ddlConfig) => {
			addedColumns.push(ddlConfig.columns);
			return { statement: 'ALTER TABLE ...', isActivated: true };
		},
		dropPrimaryKey: () => '',
	};
	const collection = {
		isActivated: true,
		properties: _.mapValues(properties, (jsonSchema, name) => ({ ...jsonSchema, compMod: { oldField: { name } } })),
		role: {
			name: 't',
			properties,
			compMod: { primaryKey: { new: [{ compositePrimaryKey }], old: [] } },
		},
	};

	getModifyPkConstraintsScriptDtos(_, ddlProvider)(collection);

	return addedColumns;
};

test('composite primary key keeps the key column order', () => {
	const columns = getAddedPkColumns([
		{ keyId: 'id-c', type: 'descending' },
		{ keyId: 'id-a', type: 'ascending' },
	]);

	assert.deepStrictEqual(columns, [
		[
			{ name: 'c', isActivated: undefined, order: 'DESC' },
			{ name: 'a', isActivated: undefined, order: 'ASC' },
		],
	]);
});

test('composite primary key drops keys whose column no longer exists', () => {
	const columns = getAddedPkColumns([{ keyId: 'id-d' }, { keyId: 'id-missing' }, { keyId: 'id-b' }]);

	assert.deepStrictEqual(
		columns.map(keyColumns => keyColumns.map(({ name }) => name)),
		[['d', 'b']],
	);
});
