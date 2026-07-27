import json

with open('workflows/communication/WFCRM001chat01.json', encoding='utf-8-sig') as f:
    data = json.load(f)

nodes = data.get('nodes', data.get('workflow', {}).get('nodes', []))
for n in nodes:
    if n['name'] == 'Enviar para Agente Comprovante':
        old = n['parameters']['jsCode']
        
        old_block = (
            'try {\n'
            '  const resp = await this.helpers.httpRequest({\n'
            '    method: "POST",\n'
            '    url: "http://localhost:5678/webhook/comprovante",\n'
            '    headers: { "Content-Type": "application/json" },\n'
            '    body: payload,\n'
            '    timeout: 30000\n'
            '  });\n'
            '  const respostaText = (resp && typeof resp === "object" ? (resp.text || resp.output || JSON.stringify(resp)) : String(resp || ""));\n'
            '  return [{ json: { status: "success", resposta: resp, text: respostaText } }];\n'
            '} catch (e) {\n'
            '  return [{ json: { status: "erro", erro: e.message || String(e), text: "Desculpe, ocorreu um erro ao processar seu comprovante. Tente novamente." } }];\n'
            '}'
        )
        
        new_block = (
            'const webhookUrl = process.env.COMPROVANTE_WEBHOOK_URL;\n'
            'if (!webhookUrl) {\n'
            '  return [{ json: { status: "erro", erro: "COMPROVANTE_WEBHOOK_URL nao configurada", text: "Erro de configuracao interna: COMPROVANTE_WEBHOOK_URL nao definida. Contate o administrador." } }];\n'
            '}\n'
            'try {\n'
            '  const resp = await this.helpers.httpRequest({\n'
            '    method: "POST",\n'
            '    url: webhookUrl,\n'
            '    headers: { "Content-Type": "application/json" },\n'
            '    body: payload,\n'
            '    timeout: 30000\n'
            '  });\n'
            '  const respostaText = (resp && typeof resp === "object" ? (resp.text || resp.output || JSON.stringify(resp)) : String(resp || ""));\n'
            '  return [{ json: { status: "success", resposta: resp, text: respostaText } }];\n'
            '} catch (e) {\n'
            '  return [{ json: { status: "erro", erro: e.message || String(e), text: "Desculpe, ocorreu um erro ao processar seu comprovante. Tente novamente." } }];\n'
            '}'
        )
        
        if old_block not in old:
            print('ERROR: Could not find old block in jsCode')
            print('Old code fragment:')
            idx = old.find('try {')
            if idx >= 0:
                print(repr(old[idx:idx+400]))
            else:
                print('Could not find "try {" in code')
                print(repr(old[:200]))
                print(repr(old[-200:]))
            exit(1)
        
        n['parameters']['jsCode'] = old.replace(old_block, new_block)
        
        if 'http://localhost:5678/webhook/comprovante' in n['parameters']['jsCode']:
            print('ERROR: localhost:5678 still present after replacement')
            exit(1)
        if 'process.env.COMPROVANTE_WEBHOOK_URL' not in n['parameters']['jsCode']:
            print('ERROR: COMPROVANTE_WEBHOOK_URL not found after replacement')
            exit(1)
        
        print('SUCCESS: Code node "Enviar para Agente Comprovante" updated')
        break

with open('workflows/communication/WFCRM001chat01.json', 'w', encoding='utf-8-sig') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print('File saved successfully')
