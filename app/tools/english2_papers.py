import json, sys
from pathlib import Path
sys.path.insert(0, r'E:\ICSE\app\tools')
from build_ss import build_question
ROOT = Path(r'E:\ICSE\app\data\english2')

def parts(items):
    return '\n'.join(f'({"i ii iii iv v".split()[k]}) {q} [{m}]' for k, (q, a, m) in enumerate(items)), \
           '\n'.join(f'({"i ii iii iv v".split()[k]}) {a}' for k, (q, a, m) in enumerate(items))

def X(title, extract, items, note):
    q, a = parts(items)
    return (title, (extract + '\n\n' if extract else '') + q, a, note)

# ------------------------------------------------ DRAMA (Julius Caesar; extracts are Shakespeare, public domain)
JC = {
 'c1': X("Question 2 - Julius Caesar, Act 3, Scene 1", "Read the extract and answer the questions that follow:\nCaesar: I could be well moved, if I were as you:\nIf I could pray to move, prayers would move me:\nBut I am constant as the northern star,\nOf whose true-fix'd and resting quality\nThere is no fellow in the firmament.", [
   ("To whom is Caesar speaking? What request has just been made to him?", "He speaks to Metellus Cimber and the other conspirators (Brutus and Cassius have also knelt). They ask him to repeal the banishment of Publius Cimber, Metellus's brother.", 3),
   ("Explain: 'I could be well moved, if I were as you.'", "Caesar says that if he were like them he too would be moved by a petition; but he is not a man who changes his mind.", 3),
   ("What does 'constant as the northern star' mean? What does it reveal of Caesar's character?", "He is fixed and unchanging like the pole star. It shows his pride, arrogance and stubbornness: he believes he is beyond all persuasion.", 3),
   ("What happens immediately after Caesar says these words?", "Casca stabs him first ('Speak, hands, for me!'), the other conspirators follow, and Brutus strikes last. Caesar says, 'Et tu, Brute? Then fall, Caesar.'", 3),
   ("Which warnings did Caesar ignore before this? Do you think he was foolish? Give a reason.", "He ignored the soothsayer's 'Beware the ides of March', Artemidorus's letter (saying 'What touches us ourself shall be last served') and Calpurnia's dream. His overconfidence and pride, shown in this very speech, made him ignore danger, so his fall seems the result of his own foolishness.", 4)], 'Julius Caesar, Act III'),
 'c2': X("Question 3 - Julius Caesar, Act 5, Scene 5", "Read the extract and answer the questions that follow:\nAntony: This was the noblest Roman of them all:\nAll the conspirators save only he\nDid that they did in envy of great Caesar;\nHe only, in a general honest thought\nAnd common good to all, made one of them.", [
   ("Where is Antony speaking and over whose body?", "In Brutus's tent on the battlefield of Philippi, over the dead body of Brutus.", 3),
   ("What does Antony mean by 'in envy of great Caesar'?", "The other conspirators killed Caesar out of jealousy of his greatness and power.", 3),
   ("Explain 'in a general honest thought and common good to all'.", "Brutus joined the conspiracy only with an honest belief that it was good for all the Romans, not for any selfish gain.", 3),
   ("How does Brutus die? Why did he choose to die in this way?", "He runs on his sword held by Strato. He did not want to be captured and led in triumph through Rome, and he believed Caesar's ghost had marked him for death.", 3),
   ("What does Octavius say about Brutus? What does this show of him and of Antony?", "Octavius says they should treat Brutus 'according to his virtue' with respect and the rites of burial in his own tent. It shows the generosity and fairness of both victors.", 4)], 'Julius Caesar, Act V'),
 'c3': X("Question 2 - Julius Caesar, Act 3, Scene 2", "Read the extract and answer the questions that follow:\nBrutus: Not that I loved Caesar less, but that I loved Rome more. Had you rather Caesar were living, and die all slaves, than that Caesar were dead, to live all freemen?", [
   ("Who is speaking and to whom? Where does the scene take place?", "Brutus is speaking to the citizens of Rome in the Forum.", 3),
   ("Explain the meaning of 'Not that I loved Caesar less, but that I loved Rome more.'", "Brutus claims he loved Caesar, but his love for Rome and its freedom was greater, so he took part in the killing.", 3),
   ("What reasons does Brutus give for Caesar's death earlier in the speech?", "He says: as Caesar loved me I weep for him; as he was fortunate I rejoice; as he was valiant I honour him; but as he was ambitious I slew him.", 3),
   ("What does Brutus say before he leaves and what request does he make to the people?", "He says he has the same dagger for himself when his country needs his death, and asks the people to stay and hear Mark Antony's speech.", 3),
   ("Compare the speeches of Brutus and Antony. Which was more effective? Why?", "Brutus speaks in plain prose and appeals to reason and honour; Antony speaks in verse, uses irony ('Brutus is an honourable man'), Caesar's mantle, wounds and will to move emotions. Antony was more effective because the crowd was swayed by feeling and he had the last word.", 4)], 'Julius Caesar, Act III'),
 'c4': X("Question 3 - Julius Caesar, Act 4, Scene 3", "Read the extract and answer the questions that follow:\nBrutus: There is a tide in the affairs of men,\nWhich, taken at the flood, leads on to fortune;\nOmitted, all the voyage of their life\nIs bound in shallows and in miseries.", [
   ("Where is Brutus and to whom is he speaking? What decision has he made?", "In his tent near Sardis he speaks to Cassius. He has decided to march to Philippi and meet the enemy at once.", 3),
   ("Explain the metaphor of the tide.", "Opportunity is like a tide: if used at its height it leads to success, but if missed life stays in 'shallows and miseries'.", 3),
   ("What does 'On such a full sea are we now afloat' mean?", "Their fortunes are at the peak: the army is strong, the people are on their side and the enemy is approaching; they must act now or lose their chance.", 3),
   ("How does Cassius respond?", "He agrees reluctantly: 'Then, with your will, go on; we'll along ourselves, and meet them at Philippi.'", 3),
   ("State two causes of the quarrel in this scene. How did it end? Did Brutus's decision prove wise?", "Brutus accused Cassius of an itching palm (taking bribes) and Cassius refused him gold; Cassius felt Brutus did not love him. They were reconciled when Brutus told of Portia's death. The decision proved unwise because they were defeated at Philippi.", 4)], 'Julius Caesar, Act IV'),
 'c5': X("Question 2 - Julius Caesar, Act 4, Scene 1", "Read the extract and answer the questions that follow:\nAntony: This is a slight unmeritable man,\nMeet to be sent on errands: is it fit,\nThe three-fold world divided, he should stand\nOne of the three to share it?", [
   ("Who is the 'slight unmeritable man'? Where has Antony sent him?", "Lepidus. Antony has sent him to Caesar's house to fetch the will.", 3),
   ("Explain 'Meet to be sent on errands'.", "He is fit only to run errands, not to share power.", 3),
   ("Who are 'the three'? What is meant by 'the three-fold world divided'?", "Antony, Octavius and Lepidus, the Triumvirate. The Roman world is divided among the three rulers.", 3),
   ("What is the proscription and what has Lepidus agreed to?", "A list of Romans condemned to death. Lepidus has agreed to the death of his own brother in exchange for Antony's nephew.", 3),
   ("What does the scene reveal of Antony's character? How does Octavius reply?", "Antony is cold, ruthless and a clever schemer who looks down on a weaker partner. Octavius answers that Antony once trusted Lepidus and took his vote in condemning men to death, showing Octavius's firmness and calculation.", 4)], 'Julius Caesar, Act IV'),
 'c6': X("Question 3 - Julius Caesar, Act 5, Scene 3", "Read the extract and answer the questions that follow:\nCassius: Come hither, sirrah:\nIn Parthia did I take thee prisoner;\nAnd then I swore thee, saving of thy life,\nThat whatsoever I did bid thee do,\nThou shouldst attempt it. Come now, keep thine oath;\nNow be a freeman: and with this good sword,\nThat ran through Caesar's bowels, search this bosom.", [
   ("To whom is Cassius speaking? What has made him order this?", "He speaks to Pindarus, his bondman. He believes that Titinius has been captured by the enemy.", 3),
   ("Explain 'Now be a freeman'.", "Cassius promises freedom to Pindarus in return for killing him now.", 3),
   ("Why does Cassius mention the sword that 'ran through Caesar's bowels'?", "It was the sword used to stab Caesar; he feels he deserves to die by it as revenge, and he calls it 'good', a sign of his fatalism.", 3),
   ("What does Pindarus do after the death of Cassius?", "He kills Cassius with the sword, and then flees far from Rome, saying that he will 'run where never Roman shall take note of him'.", 3),
   ("What was Cassius's mistake? What does this scene show about him?", "Titinius had not been captured; he was greeted by friends. Cassius's mistake of trusting a distant report shows his despair and hasty judgement, in contrast to the calmer Brutus.", 4)], 'Julius Caesar, Act V'),
}
# ------------------------------------------------ STORIES (no extracts are quoted; questions are asked on the story)
ST = {
 's1': X("Question 4 - 'The Elevator' by William Sleator", None, [
   ("Describe Martin's apartment building and the elevator that he disliked.", "The building is old; Martin lives on the seventeenth floor. The elevator is small, dim and shuddering, and it slams shut and stops between floors.", 3),
   ("Why does Martin not want to use the stairs?", "The stairwell is dark and echoing, and he arrives exhausted and frightened.", 3),
   ("What does the large woman do on the second occasion that frightens Martin?", "She boards at the third floor and presses the eighteenth-floor button; she stares at him and watches him leave at seventeen, so he realises she knows where he lives.", 3),
   ("How does Martin's father treat him in the hospital and afterwards?", "He is indifferent and harsh: he leaves Martin alone in the elevator on the way home and tells him to 'grow up'.", 3),
   ("How does the author create horror at the end of the story?", "By leaving Martin alone and injured, with the woman pressing STOP and saying 'Hello, Martin'; the story stops without explaining her intention, which leaves the reader with terror.", 4)], 'The Elevator'),
 's2': X("Question 5 - 'The Last Lesson' by Alphonse Daudet", None, [
   ("Why was Franz tempted to skip school that morning and what stopped him?", "The weather was warm and bright, with birds and Prussian soldiers drilling; but he resisted and ran to school.", 3),
   ("What was unusual about the classroom that morning?", "It was as quiet as a Sunday morning; M. Hamel wore his best clothes and the villagers sat on the back benches.", 3),
   ("What does M. Hamel say about the French language?", "That it is the most beautiful, clearest and most logical language, which they must guard among themselves and never forget.", 3),
   ("Why had the old villagers come to the class?", "To thank M. Hamel for forty years of faithful service and to show their respect for their country, as it was the last lesson.", 3),
   ("What is the significance of 'Vive la France!' on the blackboard? What theme does the story bring out?", "M. Hamel is too overcome to speak; his words show love for his country and its language. The story shows patriotism and the importance of the mother tongue.", 4)], 'The Last Lesson'),
 's3': X("Question 4 - 'The Pedestrian' by Ray Bradbury", None, [
   ("In which year is the story set? Why are the streets empty at night?", "In 2053. Everyone is indoors watching television.", 3),
   ("Describe the police car and the manner in which it questions Mead.", "It is a lone robotic car with no human driver and a cold metallic voice; it asks him his name, profession and why he is walking, and treats his answers with suspicion.", 3),
   ("What does the author mean by the 'Psychiatric Center for Research on Regressive Tendencies'?", "A place where those who do not conform, like Mead, are treated as mentally unsound and made to follow the rules of the society.", 3),
   ("What is ironic in the way the story ends?", "Mead is called mad while the whole society is shut away, and his own house, the only lit one, looks warm and bright as he is taken.", 3),
   ("What does the story warn us against?", "Excessive dependence on technology, loss of human contact and nature, loss of individuality and the danger of a state that punishes difference.", 4)], 'The Pedestrian'),
 's4': X("Question 5 - 'With the Photographer' by Stephen Leacock", None, [
   ("Why does the narrator go to the photographer?", "He wants a portrait that his family and friends can keep as a remembrance of him.", 3),
   ("How is the narrator treated when he reaches the studio?", "The photographer is cold and keeps him waiting an hour, and then treats him as an object to be arranged.", 3),
   ("What absurd instructions does the photographer give?", "He says his face is 'quite wrong' and asks him to lower his ears, close his mouth, expand his lungs and turn his head in different directions.", 3),
   ("What does the photographer do with the photograph and what is the narrator's reaction?", "He retouches the eyebrows and mouth so heavily that it is not recognisable; the narrator calls it a 'worthless bauble' and leaves.", 3),
   ("What is the theme of the story? How does Leacock create humour?", "The theme is the need to accept oneself naturally and the folly of artificial perfection; humour arises from exaggeration, understatement and the photographer's absurd demands.", 4)], 'With the Photographer'),
 's5': X("Question 4 - 'The Last Lesson' (character study)", None, [
   ("Describe how Franz changes during the lesson.", "He starts as a careless boy who hates lessons but becomes attentive and regretful, understanding his teacher and his language.", 3),
   ("What does Franz regret?", "He regrets that he wasted time in play and did not learn French properly, and that he will never learn it in school again.", 3),
   ("How does M. Hamel blame himself and the parents?", "He says that he had often sent the pupils to water his flowers instead of teaching, and that the parents were not eager to teach their children; he says all are to blame.", 3),
   ("What sounds are heard at noon and how does M. Hamel react?", "The church clock strikes twelve and the Angelus rings; the Prussians' trumpets sound. M. Hamel turns pale, cannot speak, writes 'Vive la France!' and signals dismissal.", 3),
   ("What qualities of M. Hamel make him a memorable character?", "He is dedicated, patriotic, humble and dignified in defeat.", 4)], 'The Last Lesson'),
 's6': X("Question 5 - 'The Elevator' (character and theme)", None, [
   ("Describe the woman who frightens Martin.", "She is large and heavy with a pig-like face, wears a shabby green coat and has sharp blue eyes, and she stares at him without speaking.", 3),
   ("How does Martin react when she is waiting in the elevator and smiles?", "He panics, runs for the stairs, trips and breaks his leg.", 3),
   ("What does Martin's father say that makes Martin feel helpless?", "He calls him a coward and tells him to grow up and use the elevator.", 3),
   ("What does the title suggest about the elevator in the story?", "It is a trap, a closed space with no escape; it stands for his fear and helplessness.", 3),
   ("Discuss the theme of fear and parental neglect in the story.", "Martin's fears grow because no adult listens to him; the father's dismissal leaves him alone with his fear, which becomes real in the end.", 4)], 'The Elevator'),
}
# ------------------------------------------------ POEMS
PO = {
 'p1': X("Question 6 - 'Haunted Houses' by H.W. Longfellow", "Read the extract and answer the questions that follow:\nAll houses wherein men have lived and died\nAre haunted houses. Through the open doors\nThe harmless phantoms on their errands glide,\nWith feet that make no sound upon the floors.", [
   ("What does the poet say about all houses in which men have lived and died?", "That they are haunted by spirits of the dead.", 3),
   ("What does 'The harmless phantoms on their errands glide' tell us about the ghosts?", "They are gentle and harmless, move about on their business and are not to be feared.", 3),
   ("Explain 'With feet that make no sound upon the floors.'", "They move silently, so that they are felt but not heard.", 3),
   ("What other places in the house do the ghosts visit? What does the poet say about the guests at table?", "They are met at the doorway, on the stair and along the passages, and there are more guests at table than the hosts invited.", 3),
   ("What is the central idea of the poem? What is the tone?", "The past is still present around us; the spirit world surrounds the world of the senses. The tone is quiet, reflective and calm.", 4)], 'Haunted Houses'),
 'p2': X("Question 7 - 'The Glove and the Lions' by Leigh Hunt", "Read the extract and answer the questions that follow:\nHe bowed, and in a moment leaped among the lions wild:\nThe leap was quick, return was quick, he has regained his place,\nThen threw the glove, but not with love, right in the lady's face.", [
   ("Who is 'he'? Why did he leap among the lions?", "Count de Lorge, who loved the lady. She had dropped her glove among the lions to test his love.", 3),
   ("What does 'The leap was quick, return was quick' tell us about him?", "He acted quickly and fearlessly and returned unharmed.", 3),
   ("Why did he throw the glove 'but not with love'?", "He threw it in anger and contempt; he realised she had risked his life for her vanity.", 3),
   ("What did King Francis say after this?", "He said 'rightly done!' and added that it was not love but vanity that sets love such a task.", 3),
   ("What is the moral of the poem? Do you admire the lady or the Count? Give a reason.", "Love must not be tested by foolish or cruel acts; courage with self-respect is admirable. We admire the Count, who showed courage and dignity.", 4)], 'The Glove and the Lions'),
 'p3': X("Question 6 - 'When Great Trees Fall' by Maya Angelou", None, [
   ("What happens in nature when great trees fall?", "Rocks on distant hills shudder, lions hunker down and even elephants lumber after safety.", 3),
   ("What do 'great trees' stand for in the poem? Give two reasons why the comparison is apt.", "Great souls, i.e. great and good people. Both are tall and strong, give shelter and support, and when they fall all around them are shaken.", 3),
   ("How does the poet describe the air after the death of great souls?", "It becomes light, rare and sterile; we breathe, but only briefly.", 3),
   ("What do we remember and regret after the death of great souls?", "Kind words unsaid and promised walks never taken.", 3),
   ("How does the mood change in the poem? What message does the last stanza give?", "Fear and grief change to hope and healing. The last stanza says that the great ones existed, and we can be better because of them.", 4)], 'When Great Trees Fall'),
 'p4': X("Question 7 - 'A Considerable Speck' by Robert Frost", None, [
   ("Where was the speck and what did the poet first think it was?", "It was on a sheet of paper on which the poet had been writing; he thought it was a speck of dust.", 3),
   ("What made the poet realise that it was a living creature?", "It moved: it ran, crept, hesitated and cowered as his pen came near.", 3),
   ("What was the poet inclined to do at first and what did he decide?", "He was inclined to crush it, but he spared it.", 3),
   ("Why does the poet call it 'considerable'?", "It had a mind and will of its own; the poet treats it as significant despite its size.", 3),
   ("What does the poem reveal about the poet's attitude to life?", "He respects every living creature, however small, and values intelligence and sensitivity wherever it is found.", 4)], 'A Considerable Speck'),
 'p5': X("Question 6 - 'The Power of Music' by Sukumar Ray", None, [
   ("Who is Bhisma Lochan Sharma and what is he famous for?", "A singer with a loud, terrible voice who sings in summer.", 3),
   ("How did the people react to his singing?", "They were terrified, turned pale and begged him to stop, but he did not listen.", 3),
   ("Mention three ridiculous effects of his voice.", "Birds turn turtle in the sky, fish dive deep, trees and houses collapse.", 3),
   ("How does the poem end?", "A wise billy goat charges and bellows at him and silences him, and peace returns.", 3),
   ("What is ironic about the title? What is the poet's purpose?", "The title promises beauty, but the poem shows the destructive power of noise. The poet wants to amuse and to mock the harm of poor performance.", 4)], 'The Power of Music'),
 'p6': X("Question 7 - 'Haunted Houses' by H.W. Longfellow", "Read the extract and answer the questions that follow:\nThe stranger at my fireside cannot see\nThe forms I see, nor hear the sounds I hear;\nHe but perceives what is; while unto me\nAll that has been is visible and clear.", [
   ("Who is the 'stranger' and what can he not see?", "A visitor who knows nothing of the house's past; he cannot see the spirits the speaker sees.", 3),
   ("What does 'He but perceives what is' mean?", "He sees only the present and the physical.", 3),
   ("What can the poet see that the stranger cannot?", "'All that has been' - the past and the spirits of the dead.", 3),
   ("Which line in the poem says that we do not truly own the houses and lands we live in?", "'We have no title-deeds to house or lands'; earlier owners from their graves still hold their old estates.", 3),
   ("How does the poem connect the spirit-world with the world of the senses?", "The spirit world surrounds this world of sense like an atmosphere, and a vital, finer air reaches it through the earthly mist.", 4)], 'Haunted Houses'),
}
ORDER = [('c1', 'c2', 's1', 's2', 'p1', 'p2'), ('c3', 'c4', 's3', 's4', 'p3', 'p4'), ('c5', 'c6', 's5', 's6', 'p5', 'p6')]
ALL = {**JC, **ST, **PO}

def mcq_pool():
    pools = {}
    for n in range(1, 14):
        d = json.loads((ROOT / 'src' / f'lesson-{n}.json').read_text(encoding='utf-8'))
        pools[n] = list(d['mcq'])
    return pools

pools = mcq_pool()
used = set()
def take(n):
    for i, it in enumerate(pools[n]):
        if (n, i) not in used:
            used.add((n, i)); return it
    raise SystemExit(f'no mcq left for {n}')

for idx, keys in enumerate(ORDER, 1):
    # 16 MCQs: 6 drama (2 per act), 5 prose (one per story), 5 poetry (one per poem)
    chs = [11, 11, 12, 12, 13, 13, 6, 7, 8, 9, 10, 1, 2, 3, 4, 5]
    qs = []
    for i, c in enumerate(chs):
        q = build_question(take(c), f'1.{i + 1}')
        q['note'] = f'{json.loads((ROOT / "src" / f"lesson-{c}.json").read_text(encoding="utf-8"))["title"]}.'
        qs.append(q)
    secs = [{'no': 1, 'title': 'Section A (compulsory): choose the correct answers.', 'marks': '16 × 1 = 16', 'type': 'mcq', 'questions': qs}]
    for no, (title, ks) in zip((2, 3, 4), (('Section B - Drama: Julius Caesar (answer one question).', keys[0:2]),
                                           ('Section C - Prose: Short Stories (answer one question).', keys[2:4]),
                                           ('Section D - Poetry (answer one question).', keys[4:6]))):
        sq = []
        for j, k in enumerate(ks):
            t, q, a, note = ALL[k]
            sq.append({'id': f'{no}.{j + 1}', 'type': 'open', 'q': f'{t}\n{q}', 'answer': a, 'note': note})
        secs.append({'no': no, 'title': title, 'marks': '16', 'type': 'open', 'fixed': True, 'questions': sq})
    paper = {'subject': 'english2', 'lesson': 900 + idx, 'title': f'Model Question Paper {idx}',
             'meta': 'Time: 2 hours · Maximum marks: 80 · ICSE Literature in English (Paper 2) layout: Section A 16, Sections B, C and D 16 each + one more question',
             'instructions': ['Section A is compulsory. Attempt one question from each of Sections B, C and D, and one other question from any Section of your choice.',
                              'Each question in Sections B-D carries 16 marks: parts (i) to (iv) 3 marks each and part (v) 4 marks. Marks: Section A 16 + one question each from B, C and D (3 × 16) + one other question of your choice (16) = 80.',
                              'Section A covers all three sections (6 drama, 5 prose and 5 poetry questions, spread over every text) and the six questions in B-D cover all three Acts, four stories and the poems.',
                              'Short extracts of Shakespeare and the poems in the public domain are quoted; for other texts questions are asked on the story or poem.'],
             'sections': secs}
    (ROOT / f'paper-{idx}.json').write_text(json.dumps(paper, ensure_ascii=False, indent=2), encoding='utf-8')
print('english2 papers built')
