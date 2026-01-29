const vscode = require('vscode');
const https = require('https');

let myStatusBarItem;
let updateInterval;

console.log('Poe Balance Extension is loading...');

function formatPercentage(n) {
    if (isNaN(n)) return 'N/A';
    const total = 1000000;
    const percentage = (n / total) * 100;
    return percentage.toFixed(1) + '%';
}

function fetchBalance() {
    console.log('Poe Balance: Fetching update...');
    const apiKey = process.env.POE_API_KEY;

    if (!apiKey) {
        myStatusBarItem.text = `$(warning) Poe: Key Missing`;
        myStatusBarItem.tooltip = 'POE_API_KEY environment variable is not set. Please restart VS Code from a terminal with the key set.';
        myStatusBarItem.show();
        console.warn('Poe Balance: POE_API_KEY not found in environment');
        return;
    }

    const options = {
        hostname: 'api.poe.com',
        path: '/usage/current_balance',
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Accept': 'application/json'
        },
        timeout: 10000
    };

    const req = https.request(options, (res) => {
        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => {
            console.log(`Poe Balance: Response status ${res.statusCode}`);
            if (res.statusCode === 200) {
                try {
                    const json = JSON.parse(data);
                    const balance = json.current_point_balance;
                    myStatusBarItem.text = `$(credit-card) Poe: ${formatPercentage(balance)}`;
                    myStatusBarItem.tooltip = `Current Poe Balance: ${balance.toLocaleString()} points\nLast updated: ${new Date().toLocaleTimeString()}`;
                    myStatusBarItem.show();
                } catch (e) {
                    myStatusBarItem.text = `$(error) Poe: Parse Error`;
                    myStatusBarItem.show();
                }
            } else {
                myStatusBarItem.text = `$(error) Poe: Error ${res.statusCode}`;
                myStatusBarItem.show();
            }
        });
    });

    req.on('error', (e) => {
        console.error('Poe Balance: Request error', e);
        myStatusBarItem.text = `$(offline) Poe: Connect Error`;
        myStatusBarItem.show();
    });

    req.end();
}

function activate(context) {
    console.log('Poe Balance: Activating...');

    myStatusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
    myStatusBarItem.command = 'poe-balance.refresh';
    context.subscriptions.push(myStatusBarItem);

    let disposable = vscode.commands.registerCommand('poe-balance.refresh', () => {
        myStatusBarItem.text = `$(sync~spin) Poe: Updating...`;
        fetchBalance();
    });
    context.subscriptions.push(disposable);

    const config = vscode.workspace.getConfiguration('poeBalance');
    const intervalSeconds = config.get('updateInterval', 300);

    // 즉시 표시 시도
    myStatusBarItem.text = `$(sync~spin) Poe: Loading...`;
    myStatusBarItem.show();

    fetchBalance();
    updateInterval = setInterval(fetchBalance, intervalSeconds * 1000);

    context.subscriptions.push(vscode.workspace.onDidChangeConfiguration(e => {
        if (e.affectsConfiguration('poeBalance.updateInterval')) {
            clearInterval(updateInterval);
            const newInterval = vscode.workspace.getConfiguration('poeBalance').get('updateInterval', 300);
            updateInterval = setInterval(fetchBalance, newInterval * 1000);
        }
    }));
}

function deactivate() {
    if (updateInterval) {
        clearInterval(updateInterval);
    }
}

module.exports = {
    activate,
    deactivate
}
