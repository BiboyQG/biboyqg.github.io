---
layout: post
title: "Spreadsheet-RL: Advancing Large Language Model Agents on Realistic Spreadsheet Tasks via Reinforcement Learning"
date: 2026-05-21 22:21:59 +00:00
image: /images/spreadsheet-rl.png
categories: publications
author: "Banghao Chi"
authors: "<strong>Banghao Chi*</strong>, Yining Xie*, Mingyuan Wu*<sup>&dagger;</sup>, Jingcheng Yang, Jize Jiang, Zhaoheng Li, Shengyi Qian, Minjia Zhang, Klara Nahrstedt, Rui Hou, Xiangjun Fan, Hanchao Yu"
venue: "International Conference on Learning Representations (ICLR)"
year: 2027
presentation: "Poster"
paper: https://arxiv.org/abs/2605.22642
openreview: https://openreview.net/forum?id=XXce8BsDpV
code: https://github.com/Spreadsheet-RL/Spreadsheet-RL
website: https://spreadsheet-rl.github.io/
dataset: https://huggingface.co/datasets/Spreadsheet-RL/Spreadsheet-RL
---

We present Spreadsheet-RL, an end-to-end reinforcement learning post-training framework for spreadsheet agents in a realistic Microsoft Excel environment. Spreadsheet-RL distills 18.8k+ ExcelForum threads and 32.6k+ workbooks into 5,928 Excel-recalculated RL tasks, pairs a filesystem-isolated Spreadsheet Gym with a high-throughput asynchronous Excel COM verifier, and runs multi-turn GRPO training—raising Qwen3-4B Pass@1 from 12.0% to 23.4% on SpreadsheetBench (matching o3) and from 8.4% to 17.2% on Domain-Spreadsheet, and Qwen3-8B from 15.9% to 22.3%.

\* Equal contribution. <sup>&dagger;</sup> Project lead.
