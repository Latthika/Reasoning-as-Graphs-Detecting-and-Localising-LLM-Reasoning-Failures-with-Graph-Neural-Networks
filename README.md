# Reasoning-as-Graphs

Can the shape of an AI model's reasoning tell you its answer is wrong?

**[See the project website](https://latthika.github.io/Reasoning-as-Graphs-Detecting-and-Localising-LLM-Reasoning-Failures-with-Graph-Neural-Networks/)**

We asked LLaMA-3.1-8B to solve grade-school math problems step by step, turned each answer into a graph, and trained two graph neural networks to spot the wrong ones. **The networks did not work.** They scored 74.4% accuracy by calling every answer correct. A logistic regression on eight simple graph measurements did better at telling right answers from wrong ones.

Graduate course project, Machine Learning with Graphs, Rice University, spring 2026.
Latthika Selvamurugan and Abhirami Kathirvel, supervised by Prof. Arlei Lopes da Silva.

> Corrected on 30 December 2026. Earlier versions of the notebooks and the paper said the networks beat the simple method. They did not. [CORRECTIONS.md](CORRECTIONS.md) lists every change.

## Results

Test set: 293 answers, 218 correct and 75 wrong.

| Method | Accuracy | AUC-ROC |
| --- | --- | --- |
| Eight graph measurements + logistic regression | 70.3% | **0.791** |
| GCN | 74.4% | 0.678 |
| GAT | 74.4% | 0.678 |
| Text only (average step embedding + logistic regression) | 64.5% | 0.639 |
| Call every answer correct | 74.4% | 0.500 |

The GCN and GAT numbers are averages of three runs. All three runs scored exactly 74.4%, and the saved models label all 293 answers correct, so they catch 0 of the 75 wrong ones.

Their AUC-ROC of 0.678 is above 0.5, so they did learn something. We never tuned the 50% cut-off to use it.

**Limits of this comparison**

- The two simple methods were fitted on training plus validation data (1,655 answers). The networks trained on 1,363.
- Three runs is too few to be sure about the gap between the methods.
- Wrong answers were longer, at 6.3 steps on average against 4.4. The graph measurements may mostly be picking up length. We did not test this.
- Answers were cut off at 512 tokens. Some may be marked wrong only because they never reached a final answer.

## Data

- Questions come from [GSM8K](https://github.com/openai/grade-school-math) and answers from `llama-3.1-8b-instant` through the Groq API at temperature 0.6.
- An answer counts as correct if its final number matches.
- In the batch logged in the Stage 1 notebook, 912 of 997 answers were correct (91.5%).
- We kept every wrong answer and three correct ones for each. That gave 1,948 answers: 1,461 correct and 487 wrong. **The 25% wrong rate comes from this sampling. It is not the model's error rate.**
- Random split: 1,363 training, 292 validation, 293 test.

## How it works

| Stage | Notebook | What it does |
| --- | --- | --- |
| 1 | `Stage1_Data_Generation` | Collects answers and labels them |
| 2 | `Stage2_Parse_Steps` | Cuts answers into 9,490 steps, 4.9 per answer |
| 3 | `Stage3_Embed_Steps` | Turns each step into 768 numbers with `all-mpnet-base-v2` |
| 4 | `Stage4_Build_Graphs` | Links the steps into 1,948 graphs |
| 5 | `Stage5_Train_GNN` | Trains the GCN, the GAT and the two simple methods |
| 6 | `Stage6_Evaluate` | Compares them |
| 7 | `Stage7_Explain` | Runs GNNExplainer on the 75 wrong test answers |

**Links between steps**

| Type | Rule |
| --- | --- |
| Sequential | One step follows the other |
| Semantic | Cosine similarity above 0.75 |
| Value-reuse | A number above 2 appears in both steps |
| Mentions-number | A number appears in three or more steps |

The last type never appears in the finished graphs. Any two steps that share a number are already linked by value-reuse.

**Models.** Both networks have two graph layers (768 to 128 to 64), average pooling and a small classifier. They use focal loss with weight 0.75 on wrong answers and 0.25 on correct ones (gamma 2), Adam at 5e-4, and early stopping on validation loss with patience 30.

**GNNExplainer.** We hoped it would point at the step that failed. Its scores were almost equal across steps. In the five printed examples, the top step scored 0.4% to 6% above an even split, so we do not claim it finds the error.

## Run it

```bash
conda create -n reasoning_graphs python=3.10 -y
conda activate reasoning_graphs
conda install pytorch cpuonly -c pytorch -y
pip install -r requirements.txt
jupyter notebook
```

Run the notebooks in order. Stage 1 needs a free [Groq API key](https://console.groq.com). The data, trained models and predictions are not in this repository, so the numbers above can be read in the saved notebook output but not recomputed without running Stage 1 again. New answers from the model will differ from ours.

`Reasoning_as_Graphs_Final.ipynb` runs Stages 2 to 7 in one notebook.

## Who did what

- **Latthika Selvamurugan:** data collection, step splitting, embeddings, graph building and the training loop.
- **Abhirami Kathirvel:** the graph networks, evaluation code and GNNExplainer stage. Latthika worked on parts of these too.

## Paper

[The course paper](paper/Reasoning-as-Graph.pdf) is kept as submitted, with a correction notice on the first page. It has not been published. Read [CORRECTIONS.md](CORRECTIONS.md) before quoting any number from it.
