# Saldo

[English](#english) · [Português](#português)

## English

Saldo is a personal finance web app for a shared household. It brings together accounts, credit cards, transactions, budgets, recurring expenses, investments, and savings goals. It also includes cash flow projections, installment planning, and JSON data export.

The app uses React, TypeScript, and Vite. Firebase Authentication handles Google sign-in, and Cloud Firestore stores and synchronizes household data. The repository includes Firestore rules and Firebase Hosting configuration.

### Run locally

1. In your Firebase project, enable Google sign-in, authorize your development domain, and create the default Firestore database in production mode.
2. From the repository root, copy the web configuration template:

   ```powershell
   Copy-Item web/.env.example web/.env
   ```

   Fill in `web/.env` with the Web SDK values from Firebase project settings. Then install dependencies and start the development server:

   ```powershell
   npm --prefix web ci
   npm run dev
   ```

   Open the address Vite prints in the terminal. The development app connects to the Firebase project you configure. Use a separate project for test data.

3. Deploy the local Firestore rules to your project:

   ```powershell
   npx firebase-tools login
   npx firebase-tools deploy --only firestore:rules --project your-project-id
   ```

4. Sign in once with each Google account you want to authorize. In Firebase Authentication, copy the UIDs of those accounts. In Firestore, create the document `households/shared` with an `allowedUids` string array containing those UIDs and a numeric `revision` set to `0`. Sign in again to use the app.

### Validate and deploy

```powershell
npm run check
npm test
npm run build
npx firebase-tools deploy --only hosting,firestore:rules --project your-project-id
```

Authorize the Hosting domain in Firebase Authentication. Before entering real financial data, verify that an authorized account can read and write and that an account outside the allowlist is denied.

The Firebase Web configuration is public in the built frontend. Access to financial data is enforced by Firestore rules that require Google sign-in, a verified email address, and a UID on the allowlist. Authorized accounts share the same household data. Keep service credentials and financial exports private.

### Automatic Hosting deployments

After publishing the repository, open **Settings → Secrets and variables → Actions**. Under **Variables**, copy the four Firebase Web values from your local `web/.env`, using the exact names from `web/.env.example`. Under **Secrets**, create `FIREBASE_SERVICE_ACCOUNT` with the full JSON for a service account authorized to deploy to Firebase Hosting. See the [service account setup guide](https://github.com/FirebaseExtended/action-hosting-deploy/blob/main/docs/service-account.md).

Every push to the default branch, including a merged pull request, builds the app and deploys it to the live Hosting channel. After configuring the credentials, you can also start **Deploy Firebase Hosting** manually from the **Actions** tab and select the default branch. Publish Firestore rules separately using the command above.

### License

Copyright © 2026 Luis Henrique. Distributed under the [MIT License](LICENSE). Copies or substantial portions of the software must retain the copyright and license notices.

## Português

Saldo é um aplicativo web de finanças pessoais para uma casa compartilhada. Reúne contas, cartões de crédito, lançamentos, orçamentos, despesas recorrentes, investimentos e metas. Também oferece projeções de fluxo de caixa, planejamento de parcelas e exportação de dados em JSON.

O aplicativo usa React, TypeScript e Vite. O Firebase Authentication gerencia o login com Google, e o Cloud Firestore armazena e sincroniza os dados da casa. O repositório inclui as regras do Firestore e a configuração do Firebase Hosting.

### Rodar localmente

1. No seu projeto Firebase, habilite o login com Google, autorize o domínio de desenvolvimento e crie o banco padrão do Firestore em modo de produção.
2. Na raiz do repositório, copie o modelo de configuração web:

   ```powershell
   Copy-Item web/.env.example web/.env
   ```

   Preencha `web/.env` com os valores do SDK Web nas configurações do projeto Firebase. Em seguida, instale as dependências e inicie o servidor de desenvolvimento:

   ```powershell
   npm --prefix web ci
   npm run dev
   ```

   Abra o endereço que o Vite informa no terminal. O aplicativo local se conecta ao projeto Firebase que você configurar. Use um projeto separado para dados de teste.

3. Publique as regras locais do Firestore no seu projeto:

   ```powershell
   npx firebase-tools login
   npx firebase-tools deploy --only firestore:rules --project seu-id-de-projeto
   ```

4. Entre uma vez com cada conta Google que deseja autorizar. Em Firebase Authentication, copie os UIDs dessas contas. No Firestore, crie o documento `households/shared` com o campo `allowedUids`, um array de strings com esses UIDs, e o campo numérico `revision` com valor `0`. Entre novamente para usar o aplicativo.

### Validar e publicar

```powershell
npm run check
npm test
npm run build
npx firebase-tools deploy --only hosting,firestore:rules --project seu-id-de-projeto
```

Autorize o domínio do Hosting no Firebase Authentication. Antes de cadastrar dados financeiros reais, verifique se uma conta autorizada consegue ler e gravar e se uma conta fora da lista tem o acesso bloqueado.

A configuração do Firebase Web é pública no frontend compilado. O acesso aos dados financeiros é controlado pelas regras do Firestore, que exigem login com Google, e-mail verificado e UID na lista de autorização. As contas autorizadas compartilham os mesmos dados. Mantenha credenciais de serviço e exportações financeiras em local privado.

### Publicação automática no Firebase Hosting

Depois de publicar o repositório, abra **Settings → Secrets and variables → Actions**. Em **Variables**, copie os quatro valores do Firebase Web do seu `web/.env`, usando os mesmos nomes de `web/.env.example`. Em **Secrets**, crie `FIREBASE_SERVICE_ACCOUNT` com o JSON completo de uma conta de serviço autorizada a publicar no Firebase Hosting. Consulte o [guia de configuração da conta de serviço](https://github.com/FirebaseExtended/action-hosting-deploy/blob/main/docs/service-account.md).

A cada push na branch padrão, inclusive após o merge de um pull request, o GitHub compila o aplicativo e publica no canal de produção do Hosting. Depois de configurar as credenciais, você também pode executar **Deploy Firebase Hosting** manualmente na aba **Actions**, selecionando a branch padrão. Publique as regras do Firestore separadamente com o comando acima.

### Licença

Copyright © 2026 Luis Henrique. Distribuído sob a [licença MIT](LICENSE). Cópias ou partes substanciais do software devem preservar os avisos de copyright e de licença.
