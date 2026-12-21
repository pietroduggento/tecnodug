---
title: "Come eseguire un'installazione pulita di Windows 11"
description: "Reinstallare Windows 11 da zero con una chiavetta USB: requisiti, creazione del supporto con Media Creation Tool, avvio e installazione passo passo."
date: 2026-06-15T15:00:00+00:00
youtubeId: "nOd8J2Zt_k0"
category: "Guide"
tags: ["windows 11", "installazione pulita", "usb", "formattazione"]
summary: ["Un'installazione pulita cancella tutto il disco scelto", "Serve una chiavetta USB da almeno 8 GB", "Il supporto si crea con il Media Creation Tool di Microsoft", "Se il PC aveva già Windows attivato, la licenza digitale si riattiva da sola"]
keySteps: ["Fai il backup dei tuoi file", "Crea la chiavetta con il Media Creation Tool", "Avvia il PC dalla chiavetta USB", "Scegli l'installazione personalizzata", "Elimina le partizioni del disco di Windows", "Completa la configurazione iniziale"]
---

Quando Windows è diventato lento, pieno di programmi inutili o instabile, la soluzione più efficace è un'**installazione pulita**: si cancella il disco e si reinstalla il sistema da zero. È anche il modo migliore per preparare un PC nuovo o un disco appena sostituito.

## Prima di iniziare

### Backup

L'installazione pulita **cancella tutto** sul disco scelto: documenti, foto, programmi. Copia i file importanti su un disco esterno o nel cloud.

### Requisiti

- Una **chiavetta USB da almeno 8 GB**, che verrà formattata.
- Un PC compatibile con Windows 11, che tra i requisiti richiede **TPM 2.0** e **Avvio protetto** (Secure Boot).
- La connessione a Internet, per scaricare Windows e completare la configurazione.

### La licenza

Se sul PC Windows 10 o 11 era già **attivato**, di solito la licenza digitale è legata all'hardware e si riattiva da sola. Durante l'installazione puoi scegliere **Non ho un codice Product Key**.

## Creare la chiavetta con il Media Creation Tool

1. Vai sulla pagina ufficiale: [microsoft.com/it-it/software-download/windows11](https://www.microsoft.com/it-it/software-download/windows11).
2. Nella sezione **Crea supporto di installazione di Windows 11** scarica lo strumento.
3. Avvialo, accetta le condizioni e scegli lingua ed edizione.
4. Seleziona **Unità flash USB** e la tua chiavetta.
5. Attendi il download e la creazione del supporto.

## Avviare il PC dalla chiavetta

Collega la chiavetta, riavvia il PC e apri il **menu di avvio** premendo il tasto giusto all'accensione. Spesso è **F12**, **F11**, **F8** o **Esc**, ma dipende dal produttore. Scegli la chiavetta USB dall'elenco.

In alternativa, da Windows: **Impostazioni → Sistema → Ripristino → Avvio avanzato → Riavvia ora**, poi **Usa un dispositivo**.

## L'installazione passo passo

1. Scegli lingua, formato ora e tastiera.
2. Quando richiesto, inserisci il codice Product Key o scegli **Non ho un codice Product Key**.
3. Seleziona l'**edizione** corrispondente alla tua licenza (per esempio Home o Pro).
4. Scegli l'installazione **personalizzata**, cioè solo Windows, senza mantenere file e app.
5. Nell'elenco dei dischi **elimina le partizioni** del disco dove era installato Windows, fino ad avere solo **Spazio non allocato**.
6. Seleziona lo spazio non allocato e premi **Avanti**.

Attenzione al punto 5: se hai più dischi, elimina solo le partizioni di quello di sistema. Le dimensioni aiutano a riconoscerlo.

Il PC si riavvierà più volte. Quando ricomincia l'avvio dalla chiavetta puoi scollegarla.

## Configurazione iniziale

Windows ti guiderà nella scelta di paese, tastiera, rete e account. Al termine conviene aprire **Windows Update** e installare tutti gli aggiornamenti e i driver disponibili.

## Conclusioni

Con una chiavetta USB e mezz'ora di tempo, un'installazione pulita restituisce un Windows 11 veloce e senza residui. La regola d'oro resta una sola: **backup prima di tutto**.
