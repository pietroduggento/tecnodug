---
title: "Come installare e configurare OBS Studio per registrare lo schermo"
description: "OBS Studio è il software gratuito per registrare lo schermo del PC. Guida a installazione, scene, fonti, audio e impostazioni di registrazione."
date: 2026-06-28T15:00:00+00:00
youtubeId: "l-hbUQ4qDgQ"
category: "Software e App"
tags: ["obs studio", "registrazione schermo", "streaming", "windows"]
summary: ["OBS Studio è gratuito, open source e senza filigrane", "Funziona con scene e fonti: cosa registrare e come disporlo", "La configurazione guidata imposta qualità e prestazioni", "MKV o MP4 frammentato proteggono la registrazione in caso di crash"]
keySteps: ["Scarica OBS Studio dal sito ufficiale", "Esegui la configurazione automatica per la registrazione", "Aggiungi la fonte Cattura schermo", "Controlla microfono e audio desktop", "Scegli cartella e formato di registrazione", "Avvia la registrazione"]
---

Per registrare un tutorial, una partita o una videochiamata non serve spendere nulla: **OBS Studio** è gratuito, open source, non aggiunge filigrane e lo usano anche molti creator professionisti. All'inizio l'interfaccia può sembrare complessa, ma bastano pochi passaggi per essere pronti.

## Download e installazione

1. Vai sul sito ufficiale: [obsproject.com](https://obsproject.com/).
2. Scegli **Windows** e scarica l'installer.
3. Avvia il file e segui la procedura con **Avanti** fino a **Installa**.

## La configurazione automatica

Al primo avvio OBS propone la **procedura guidata di configurazione automatica**. Scegli **Ottimizza solo per la registrazione** se non fai dirette: OBS testerà il PC e imposterà risoluzione, frame rate e codifica adatti. Puoi rilanciarla in qualsiasi momento dal menu **Strumenti**.

## Scene e fonti: come ragiona OBS

- Una **scena** è una "inquadratura" completa.
- Le **fonti** sono gli elementi che la compongono: schermo, finestra, webcam, immagini, testo.

Per registrare lo schermo:

1. Nel riquadro **Fonti** premi **+**.
2. Scegli **Cattura schermo** (tutto il monitor) oppure **Cattura finestra** (un solo programma).
3. Dai un nome alla fonte e conferma.

Se vedi un'anteprima nera con Cattura schermo, prova a cambiare il **metodo di cattura** nelle proprietà della fonte: è un problema noto soprattutto sui portatili con due schede grafiche.

## L'audio

Nel **Mixer audio** trovi di solito **Audio desktop** (i suoni del PC) e **Mic/Aux** (il microfono). Parla e osserva le barre: devono muoversi restando lontane dalla zona rossa. Con l'icona a ingranaggio puoi aggiungere filtri come la **soppressione del rumore**.

## Impostazioni di registrazione

Da **Impostazioni → Uscita**:

| Impostazione | Consiglio |
| --- | --- |
| Percorso registrazione | Una cartella con spazio libero, meglio su SSD |
| Formato | **MKV** o **MP4 frammentato**, che non si corrompono se OBS si chiude all'improvviso |
| Codificatore | Quello **hardware** della scheda grafica (NVIDIA NVENC, AMD o Intel QuickSync) se disponibile |

Se registri in MKV puoi convertire il file in MP4 da **File → Converti registrazioni**, senza perdere qualità.

## Registrare

Premi **Avvia registrazione** in basso a destra e **Interrompi registrazione** quando hai finito. Da **File → Mostra registrazioni** apri direttamente la cartella con i video.

## Conclusioni

Con una scena, una fonte di cattura e l'audio controllato, OBS Studio è pronto per registrare lo schermo in alta qualità e gratis. Da qui puoi aggiungere webcam, testi e transizioni man mano che prendi confidenza.
