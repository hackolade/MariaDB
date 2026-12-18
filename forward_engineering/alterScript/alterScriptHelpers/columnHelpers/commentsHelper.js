const { getOldColumnName } = require('../../../utils/general');

/**
 * @return {(columnName: string, columnJsonSchema: Object, collection: Object) => boolean}
 * */
const hasCommentChanged = _ => (columnName, columnJsonSchema, collection) => {
	const newComment = columnJsonSchema.description;
	const oldName = getOldColumnName({ name: columnName, jsonSchema: columnJsonSchema });
	const oldComment = collection.role.properties[oldName]?.description;

	const shouldUpsertComment = newComment && (!oldComment || newComment !== oldComment);
	const shouldRemoveComment = oldComment && !newComment;

	return shouldUpsertComment || shouldRemoveComment;
};

module.exports = {
	hasCommentChanged,
};
