
const fs = require('node:fs');
const YAML = require('yaml');

const files = [
    'api-gateway/openapi.yaml',
    'server/openapi.yaml',
    'ai-agent-service/openapi.yaml',
    'symptom-reference-service/openapi.yaml'
];

const methods = ['get', 'post', 'put', 'patch', 'delete'];

for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    const document = YAML.parseDocument(text);
    const paths = document.get('paths', true);

    let added = 0;

    for (const pathPair of paths.items) {
        const pathNode = pathPair.key;
        const pathValue = pathPair.value;
        const route = pathNode.value;
        const operations = pathValue;

        for (const operation of operations.items) {
            const method = operation.key.value;

            if (!methods.includes(method)) {
                continue;
            }

            const details = operation.value;

            if (details.has('operationId')) {
                continue;
            }

            const routeName = route
                .replace(/\{([^}]+)\}/g, 'by_$1')
                .replace(/[^a-zA-Z0-9]+/g, '_')
                .replace(/^_+|_+$/g, '');

            const operationId = `${method}_${routeName}`;

            details.set('operationId', operationId);
            added++;
        }
    }

    if (added > 0) {
        fs.writeFileSync(file, document.toString());
    }

    console.log(`${file}: added ${added} operation IDs`);
}
