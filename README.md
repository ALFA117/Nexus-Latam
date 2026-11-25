<div align="center">

# ⚡ NEXUS LATAM

### Financiamiento comercial B2B para Latinoamérica, orquestado por 5 agentes de IA sobre Arbitrum.

[![Demo](https://img.shields.io/badge/Demo_simulada-nexus--latam--kappa.vercel.app-00D4FF?style=for-the-badge&logo=vercel&logoColor=black)](https://nexus-latam-kappa.vercel.app)
[![Demo interactivo](https://img.shields.io/badge/Demo_interactivo-%2Fdemo-9B30FF?style=for-the-badge)](https://nexus-latam-kappa.vercel.app/demo)
[![ETH México 2026](https://img.shields.io/badge/ETH_México_2026-Arbitrum_Track-F7B731?style=for-the-badge)](#-eth-méxico-2026)
[![Licencia MIT](https://img.shields.io/badge/Licencia-MIT-2ea44f?style=for-the-badge)](LICENSE)

[![CI](https://github.com/ALFA117/Nexus-Latam/actions/workflows/ci.yml/badge.svg)](https://github.com/ALFA117/Nexus-Latam/actions/workflows/ci.yml)
![Rust](https://img.shields.io/badge/Rust-Arbitrum_Stylus-000000?logo=rust&logoColor=white)
![Arbitrum](https://img.shields.io/badge/Arbitrum-Sepolia-28A0F0?logo=arbitrum&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js_14-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![Claude](https://img.shields.io/badge/Claude-Anthropic_SDK-D97757?logo=anthropic&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)

<br/>

<img src="docs/img/hero.jpg" alt="NEXUS LATAM en una laptop (portada con la etiqueta Demo simulada) y en un celular (demo interactivo en el paso del YieldAgent)" width="100%" />

**[▶ Ver el demo](https://nexus-latam-kappa.vercel.app/demo)** · **[Command center](https://nexus-latam-kappa.vercel.app/trades)** · **[Cómo funciona](#-cómo-funciona)** · **[Handoff](HANDOFF.md)**

</div>

> [!IMPORTANT]
> **Es una demo simulada.** Los contratos Stylus y la API **nunca se desplegaron**: todo lo que se ve en el sitio corre en el navegador con **datos de ejemplo** (el propio sitio lo marca como "Demo simulada" y "Datos de ejemplo, sin backend"). El código de contratos, agentes y API está completo en el repo; para correrlo de verdad faltan credenciales externas (ver [HANDOFF.md](HANDOFF.md)).

---

## 🌎 El problema

Una PyME latinoamericana que le compra a un proveedor en otro país depende del banco para una **carta de crédito**: el trámite es lento, las comisiones son altas, el cumplimiento KYC/AML queda en papeles y los pagos entre México, Brasil, Colombia y Argentina viajan por rieles distintos.

## ✅ La idea

Un protocolo donde **5 agentes de IA** recorren el ciclo completo de *trade finance* y cada paso deja huella on-chain:

```
Solicitud → ComplianceNFT → Escrow on-chain → Carta de Crédito (LC-NFT)
   → Yield en Aave V3 mientras dura la operación → Liquidación SPEI / PIX / PSE / CVU → Audit-NFT
```

**Ejemplo del demo:** una empresa de México paga **US$25,000** a un proveedor de Brasil vía **PIX**. El NexusRouter clasifica la solicitud, el ComplianceAgent emite el ComplianceNFT, el TradeAgent abre el escrow y la carta de crédito, el YieldAgent deposita los fondos en Aave V3 (80 % del rendimiento al vendedor, 20 % al protocolo) y el AuditAgent cierra con el rastro de auditoría. El fee del protocolo en el contrato es de **0.3 % (30 bps)** y el objetivo de diseño es liquidar en **menos de 60 segundos**.

<div align="center">
<img src="docs/img/tres.jpg" alt="Tres celulares: command center con datos de ejemplo, demo interactivo en el paso 5 de 7 y la capa de agentes" width="100%" />
<br/><sub>Command center · demo interactivo paso a paso · la capa de agentes.</sub>
</div>

## 🖥️ Pantallas

<table>
<tr>
<td width="50%"><img src="docs/img/demo-run.jpg" alt="Demo interactivo: paso 5 de 7, fondos en Aave V3, con ComplianceNFT y LC-NFT acuñados" /><p align="center"><sub><b>Demo interactivo</b> — 7 pasos con auto-play, traza de cada agente y los NFTs que se van acuñando.</sub></p></td>
<td width="50%"><img src="docs/img/trades.jpg" alt="Command center con KPIs y operaciones de ejemplo, y el monitor de agentes" /><p align="center"><sub><b>Command center</b> — operaciones por estado y rail, con monitor de agentes (datos de ejemplo).</sub></p></td>
</tr>
<tr>
<td width="50%"><img src="docs/img/yield.jpg" alt="Yield vault: posiciones en Aave V3 y simulador de rendimiento" /><p align="center"><sub><b>Yield vault</b> — posiciones en Aave V3 y simulador de rendimiento.</sub></p></td>
<td width="50%"><img src="docs/img/compliance.jpg" alt="Compliance registry con tiers BASIC, VERIFIED y PREMIUM" /><p align="center"><sub><b>Compliance registry</b> — consulta del ComplianceNFT por wallet, con tiers BASIC / VERIFIED / PREMIUM.</sub></p></td>
</tr>
<tr>
<td width="50%"><img src="docs/img/audit.jpg" alt="Audit trail con bundles de 500 transacciones y árbol Merkle" /><p align="center"><sub><b>Audit trail</b> — bundles de 500 transacciones con raíz Merkle SHA-256.</sub></p></td>
<td width="50%"><img src="docs/img/agents.jpg" alt="Intelligence layer: ficha del NexusRouter con sus herramientas y prompt" /><p align="center"><sub><b>Agentes</b> — rol, herramientas y prompt de cada uno.</sub></p></td>
</tr>
</table>

<sub>Las cifras de estas pantallas son de ejemplo, no actividad real del protocolo.</sub>

## 🧠 Cómo funciona

```mermaid
flowchart LR
    UI["Dashboard Next.js"] -->|REST y SSE| API["API Express"]
    API --> R["NexusRouter: orquestador"]
    R --> C["ComplianceAgent: KYC y AML"]
    R --> T["TradeAgent: carta de credito y escrow"]
    R --> Y["YieldAgent: Aave V3"]
    R --> A["AuditAgent: Merkle"]
    C --> CR["ComplianceRegistry"]
    T --> TE["TradeEscrow"]
    Y --> NV["NexusVault"]
    T --> BP["BatchPayment"]
    C --> RP["Rare Protocol: NFTs"]
    A --> RP
    BP --> B["Bitso Business: SPEI, PIX, PSE, CVU"]
```

### 🤖 Los 5 agentes (`apps/agents/orchestrator/nexus.orchestrator.ts`)

| Agente | Rol |
|:--|:--|
| **NexusRouter** | Clasifica la solicitud y decide la ruta |
| **ComplianceAgent** | KYC/AML con la API de Bitso Business → ComplianceNFT |
| **TradeAgent** | Carta de crédito y escrow → LC-NFT |
| **YieldAgent** | Deposita en Aave V3 vía NexusVault |
| **AuditAgent** | Empaqueta transacciones en un árbol Merkle → Audit-NFT |

Los agentes usan el Anthropic SDK con **prompt caching**; el modelo configurado en el código es `claude-sonnet-4-20250514`.

### 🦀 Contratos (Rust · Arbitrum Stylus, `apps/contracts/src`)

| Contrato | Qué hace |
|:--|:--|
| `TradeEscrow` | Estados `PENDING → FUNDED → DELIVERED → SETTLED / DISPUTED`; fee de 30 bps y 20 % del yield al protocolo |
| `BatchPayment` | Hasta 500 pagos en una sola transacción |
| `NexusVault` | Integración con el pool de Aave V3 |
| `ComplianceRegistry` | Registro KYC con tiers `BASIC`, `VERIFIED` y `PREMIUM` |

### 🎴 NFTs (Rare Protocol CLI)

| NFT | Cuándo se acuña |
|:--|:--|
| **ComplianceNFT** | Al completar KYC/AML |
| **LC-NFT** | Al crear la carta de crédito |
| **Settlement-NFT** | Al liquidar la operación |
| **Audit-NFT** | Por cada bundle de transacciones auditadas |

### 🌐 Rieles de pago (`apps/agents/services/bitso.service.ts`)

| País | Riel |
|:--|:--|
| 🇲🇽 México | SPEI |
| 🇧🇷 Brasil | PIX |
| 🇨🇴 Colombia | PSE |
| 🇦🇷 Argentina | CVU / CBU |

<details>
<summary><b>Endpoints de la API</b> (<code>apps/api/routes/nexus.routes.ts</code>)</summary>

| Método | Ruta | Qué hace |
|---|---|---|
| `POST` | `/trades` | Crea una operación (corre los agentes) |
| `GET` | `/trades` · `/trades/:id` | Lista operaciones · estado de una |
| `POST` | `/trades/:id/fund` | Fondea el escrow |
| `GET` | `/compliance/:address` | ComplianceNFT de una wallet |
| `GET` | `/fx/quote` | Cotización de tipo de cambio |
| `GET` | `/audit/:tradeId` | Rastro de auditoría |
| `GET` | `/events` | Eventos de los agentes por SSE |
| `GET` | `/health` | Salud del servicio |

</details>

## 🛠 Stack

| Capa | Tecnología |
|:--|:--|
| Contratos | Rust + Arbitrum Stylus SDK |
| Agentes | TypeScript + Anthropic SDK (prompt caching) |
| Pagos | Bitso Business API (firma HMAC-SHA256) |
| NFTs | Rare Protocol CLI (`@rareprotocol/rare-cli`) |
| Yield | Aave V3 en Arbitrum |
| Frontend | Next.js 14 · React 18 · Tailwind CSS · Framer Motion · wagmi / viem · PWA |
| API | Express + TypeScript, eventos por SSE |
| Calidad | Vitest (45 pruebas del frontend) · GitHub Actions (tipos, pruebas, build, `cargo check`) |
| Deploy | Vercel (frontend) · Docker Compose para correr API y frontend juntos |

## 🚀 Correrlo

```bash
git clone https://github.com/ALFA117/Nexus-Latam.git
cd Nexus-Latam
cp .env.example .env        # llena tus llaves
npm install
npm run dev                 # API en :3001 y frontend en :3000
```

<details>
<summary><b>Otras formas y los contratos</b></summary>

```bash
docker compose up                         # API + frontend con Docker
npm run dev --workspace=apps/frontend     # solo el frontend
npm test                                  # pruebas de todos los workspaces

cd apps/contracts                         # requiere el toolchain de Arbitrum Stylus
cargo stylus check
cargo stylus deploy --private-key $PRIVATE_KEY
```

Los pasos para desplegar los contratos en Arbitrum Sepolia, conectar Bitso y Rare Protocol y configurar Vercel están en **[HANDOFF.md](HANDOFF.md)**.

</details>

## 📂 Documentación

| Documento | Para qué |
|:--|:--|
| [HANDOFF.md](HANDOFF.md) | Estado del proyecto y checklist de credenciales para desplegarlo de verdad |
| [NEXUS_LATAM_Proyecto_Completo.md](NEXUS_LATAM_Proyecto_Completo.md) | El documento completo del proyecto |
| [Lista de Puntos.md](Lista%20de%20Puntos.md) | Avance por rondas |

## 🏆 ETH México 2026

Presentado en el **Arbitrum Track** de ETH México 2026, ft. Mongli DAO.

## 📄 Licencia

MIT — ver [LICENSE](LICENSE).

---

<div align="center">

**Carta de crédito, escrow, yield y auditoría en un solo flujo.**

</div>
