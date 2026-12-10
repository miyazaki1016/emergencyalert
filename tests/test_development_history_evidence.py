"""Evidence provenance, incomplete data, revision retention and preflight search."""
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

spec=importlib.util.spec_from_file_location('history',Path(__file__).resolve().parents[1]/'scripts/development_history_evidence.py')
history=importlib.util.module_from_spec(spec);spec.loader.exec_module(history)

class FakeAPI:
    repo='test/repo'
    pending=set()
    calls=0
    def pages(self,path,field=None): return []
    def get(self,path):
        return {'title':'Stride experiment','body':'47 regions missed','head':{'sha':'a'*40,'ref':'research'},'base':{'sha':'b'*40,'ref':'feature'},'state':'closed','merged_at':'2026-01-01','merge_commit_sha':'c'*40,'updated_at':'2026-01-02','draft':False}

class HistoryTests(unittest.TestCase):

    def test_long_source_arrow_and_node_assert_keep_correct_line(self):
        implementation = '// padding\n' * 1900 + 'export const ready = (count: number): boolean => count === 12;\n'
        head = 'a' * 40
        with patch.object(history, 'git', side_effect=[str(len(implementation.encode())), implementation]):
            source = history.source(head, 'lib/cycle.ts')
        self.assertEqual(source['coverage'], '全文')
        case = {'files': [
            {'path':'lib/cycle.ts','url':'https://github.com/test/repo/blob/'+head+'/lib/cycle.ts','source':source},
            {'path':'tests/cycle.test.ts','url':'https://github.com/test/repo/blob/'+head+'/tests/cycle.test.ts',
             'source':{'text':'import assert from "node:assert/strict";\nimport {ready} from "../lib/cycle.ts";\n'
                              'test("必要コマが全部揃ったら完了", () => { assert.equal(ready(12), true); });\n'}},
        ]}
        row, = history.decision_candidates(case, 'test/repo')
        self.assertTrue(row['links'][0].endswith('#L1901'))
        self.assertIn('count === 12', row['behavior'])
        self.assertIn('未確認', row['verification'])

    def test_truncated_history_refreshes_without_mutating_previous_record(self):
        old = {'head':'a'*40, 'files':[
            {'path':'lib/cycle.ts','source':{'coverage':'先頭18000文字・原本リンク参照','text':'old'}, 'url':'code'}]}
        with patch.object(history, 'ensure_commit') as ensure, patch.object(history, 'source', return_value={
                'coverage':'全文','text':'full'}) as source:
            current = history.refresh_truncated_sources(old)
            ensure.assert_called_once_with('a'*40)
            source.assert_called_once_with('a'*40, 'lib/cycle.ts')
        self.assertEqual(current['files'][0]['source']['text'], 'full')
        self.assertEqual(old['files'][0]['source']['text'], 'old')
    def test_extracts_node_assert_and_skips_interpolated_test_titles(self):
        case = {'files': [
            {'path': 'lib/turn.ts', 'url': 'code', 'source': {
                'text': 'export function canResume(ready) {\n  return ready === true;\n}\n'}},
            {'path': 'tests/turn.test.ts', 'url': 'test', 'source': {'text': (
                'import assert from "node:assert/strict";\n'
                'import {canResume} from "../lib/turn.ts";\n'
                'test("待機中は復帰しない", () => {assert.equal(canResume(false), false);});\n'
                'test(`state ${ready ? "ready" : "waiting"}`, () => {assert.equal(canResume(true), true);});\n')}},
        ]}
        decision, = history.decision_candidates(case, 'test/repo')
        self.assertEqual(decision['links'], ['code#L1', 'test#L3'])
        self.assertIn('assert.equal(canResume(false), false)', decision['verification'])
        self.assertIn('未確認', decision['verification'])

    def test_decision_candidates_link_test_code_and_proof_without_pr_summary(self):
        head = 'a' * 40
        root = 'https://github.com/test/repo'
        def file(path, text):
            return {'path': path, 'url': f'{root}/blob/{head}/{path}', 'source': {'text': text}}
        files = [
            file('lib/cycle.ts', 'export function retain(input) {\n  return input.newTime <= input.oldTime;\n}\n'),
            file('lib/cycle.test.ts', 'test("drops an older retry when a newer candidate exists", () => {\n'
                 ' expect(retain({oldTime:"20260101003000",newTime:"20260101003700"})).toBe(false);\n});'),
            file('scripts/http-503-retry-proof.ts', 'const schedule = process.env.RETRY_SCHEDULE_MS ?? "30000,60000";'),
            file('.github/workflows/proof.yml', 'run: npx tsx scripts/http-503-retry-proof.ts'),
        ]
        case = {'id':'pr-42','title':'isolated sample','head':head,'files':files,
                'curated': {'proof_observations': {'scripts/http-503-retry-proof.ts': {'run_id':7,'result':'1件復帰'}}},
                'runs':[{'id':7,'head_sha':'b'*40,'conclusion':'success','url':f'{root}/actions/runs/7'}]}
        case['decisions'] = history.decision_candidates(case,'test/repo')
        proof, decision = case['decisions']
        self.assertIn('0.5分・1分', proof['behavior'])
        self.assertIn('未確認', proof['verification'])
        self.assertIn('proof.yml', proof['links'][1])
        self.assertIn('toBe(false)', decision['verification'])
        self.assertIn('return input.newTime', decision['behavior'])
        self.assertTrue(decision['links'][1].endswith('lib/cycle.test.ts#L1'))
        for query in ['503 リトライ','503を取り直してる間に次の7分が来たら？']:
            self.assertEqual(history.search({'pr-42':case},query), [case])
        case['runs'][0]['head_sha'] = head
        case['decisions'] = history.decision_candidates(case,'test/repo')
        proof = case['decisions'][0]
        self.assertIn('1件復帰', proof['verification'])
        self.assertIn(f'{root}/actions/runs/7', proof['links'])
        with tempfile.TemporaryDirectory() as temp:
            history.render_output({'generated_at':'now','cases':{'pr-42':case},'coverage':{'errors':[]}},temp,'test/repo')
            index = json.loads(Path(temp,'search-index.json').read_text())['cases'][0]
            self.assertIn('503を取り直してる間に次の7分が来たら？',index['search_text'])
            self.assertIn('1件復帰', index['search_text'])

    def test_phone_search_retains_code_conditions_and_main_status(self):
        with tempfile.TemporaryDirectory() as temp:
            case={'id':'pr-62','title':'研究','state':'merged','main_status':'main祖先として未確認',
                  'remaining':'受入試験が未完了','files':[],
                  'code_facts':[{'file':'test.ts','kind':'条件','expression':'expect(missed).toBe(47)','url':'https://github.com/test/repo/blob/sha/test.ts'}]}
            history.render_output({'generated_at':'now','cases':{'pr-62':case},'coverage':{'errors':[]}},temp,'test/repo')
            index=json.loads(Path(temp,'search-index.json').read_text())['cases'][0]
            self.assertIn('toBe(47)',index['search_text'])
            self.assertEqual(index['remaining'],'受入試験が未完了')
            row=next(line for line in Path(temp,'README.md').read_text().splitlines() if 'cases/pr-62.md' in line)
            self.assertIn('main祖先として未確認',row)

    def test_checkout_race_fetches_exact_missing_pr_head(self):
        import subprocess
        sha='a'*40
        with patch.object(history,'git',side_effect=[subprocess.CalledProcessError(1,'git'),'', '']) as run:
            history.ensure_commit(sha)
            self.assertEqual(run.call_args_list[1].args,('fetch','--quiet','--no-tags','origin',sha))
        with self.assertRaises(ValueError):history.ensure_commit('main; echo secret')

    def test_merged_into_feature_is_not_main_or_production(self):
        api=FakeAPI();api.main_sha='d'*40
        import subprocess
        with patch.object(history,'ensure_commit'),patch.object(history,'local_files',return_value=[]),patch.object(history,'local_commits',return_value=[]),patch.object(history.subprocess,'check_call',side_effect=subprocess.CalledProcessError(1,'git')):
            case=history.collect_pr(api,'62',{}, {},{})
        self.assertEqual(case['state'],'merged')
        self.assertIn('main祖先として未確認',case['main_status'])
        self.assertIn('未確認',case['production'])
        self.assertNotIn('検証済み',case['verification'])

    def test_search_uses_all_terms_including_numeric_conclusion(self):
        cases={'pr-62':{'id':'pr-62','title':'ズーム4 間引き','curated':{'conclusion':'stride2 47雨域を完全見逃し'}},'pr-1':{'id':'pr-1','title':'stride2の別件'}}
        self.assertEqual([c['id'] for c in history.search(cases,'stride2 47')],['pr-62'])
        self.assertEqual(history.search(cases,''),[])

    def test_redact_secrets_and_skip_sensitive_source(self):
        secret='ghp_'+'a'*36
        self.assertNotIn(secret,history.clean('Authorization: Bearer '+secret))
        self.assertNotIn('password-value',history.clean('password="password-value"'))
        with patch.object(history,'git') as mocked:
            self.assertNotIn('text',history.source('a'*40,'.env.production'))
            mocked.assert_not_called()

    def test_revisions_survive_changed_and_deleted_branch(self):
        with tempfile.TemporaryDirectory() as temp:
            old={'id':'branch-old','title':'昔の検証','files':[],'state':'研究','curated':{'conclusion':'47雨域'}}
            prior={'cases':{'branch-old':old}}; report={'repository':'test/repo','generated_at':'2026-11-09T01:00:00Z','default_branch':'main','snapshot':{'prs':{},'branches':{'main':'b'*40}}}
            history.dump(Path(temp,'revisions','branch-old','old.json'),old)
            state=history.build(report,FakeAPI(),temp,prior)
            self.assertTrue(state['cases']['branch-old']['archived'])
            self.assertTrue(Path(temp,'revisions','branch-old','old.json').exists())
            self.assertIn('47雨域',Path(temp,'cases','branch-old.md').read_text())

    def test_missing_api_cache_never_fabricates_evidence(self):
        with tempfile.TemporaryDirectory() as temp:
            api=history.API('test/repo',temp,True)
            with self.assertRaises(history.Missing):api.get('/pulls/9')
            self.assertEqual(len(api.pending),1)

    def test_viewer_escapes_untrusted_pr_html(self):
        with tempfile.TemporaryDirectory() as temp:
            c={'id':'pr-1','title':'<img src=x onerror=alert(1)>','body':'</script><script>alert(1)</script>','state':'open','files':[],'curated':{'summary':'悪意あるHTMLを表示テキストとして扱う'}}
            history.render_output({'generated_at':'now','cases':{'pr-1':c},'coverage':{'errors':[]}},temp,'test/repo')
            viewer=Path(temp,'search.html').read_text()
            self.assertNotIn('<img src=x',viewer)
            self.assertNotIn('</script><script>alert(1)',viewer)

    def test_exact_code_fact_retains_source_link_and_assertion(self):
        facts=history.code_facts([{'path':'tests/parity.ts','patch':'+expect(missed).toBe(47);','url':'https://github.com/test/repo/blob/sha/tests/parity.ts'}])
        self.assertEqual(facts[0]['kind'],'テストの期待値・条件')
        self.assertIn('47',facts[0]['expression'])
        self.assertIn('tests/parity.ts',facts[0]['url'])

    def test_unchanged_pr_reuses_evidence_without_requests(self):
        meta={'head':'a'*40,'state':'open','updated_at':'now'}
        fingerprint=history.digest([history.VERSION,meta,None,history.digest([])])
        old={'id':'pr-1','title':'既存成果','head':'a'*40,'files':[],'fingerprint':fingerprint,'state':'open'}
        report={'repository':'test/repo','generated_at':'2026-11-09T01:00:00Z','default_branch':'main','snapshot':{'prs':{'1':meta},'branches':{'main':'b'*40}}}
        with tempfile.TemporaryDirectory() as temp,patch.object(history,'collect_pr',side_effect=AssertionError('Unchanged PR reread')),patch.object(history.subprocess,'run') as run:
            run.return_value.returncode=1
            state=history.build(report,FakeAPI(),temp,{'cases':{'pr-1':old}})
            self.assertEqual(state['cases']['pr-1']['title'],'既存成果')


class VisionHistoryTests(unittest.TestCase):
    def test_overview_keeps_stable_ids_and_scope(self):
        text = """## 構想・思想の継承
### ラウンジ
- **AIの提案／保留** 短い演出
### 記憶・想い出
- **ユーザー確定の記録** 24時間
## 別の章
### 会話
対象外
"""
        rows = list(history.vision_entries(text, 'docs/IMPLEMENTATION_OVERVIEW.md'))
        self.assertEqual([r[0] for r in rows], ['MISAKI-VISION-LOUNGE', 'MISAKI-VISION-MEMORY'])
        self.assertIn('AI提案', rows[0][3])
        self.assertIn('保留', rows[0][3])
        self.assertNotIn('ユーザー確定事項', rows[0][3])
        self.assertIn('ユーザー確定事項', rows[1][3])

    def test_draft_is_distinct_and_requires_matching_snapshot(self):
        sources = ['100644 git entry', '| VISION-002 | 雨を見守る | 確定 | 根拠 |',
                   '100644 git entry', '| VISION-002 | 雨を見守る | AI提案・保留 | 根拠 |']
        draft = {'draft':True,'state':'open','base_ref':'main','head':'a'*40,
                 'files':[{'path':'docs/PRODUCT_VISION_INDEX.md'}]}
        with patch.object(history, 'git', side_effect=sources):
            rows = history.collect_visions('owner/emergencyalert', 'b'*40, {'pr-999':draft}, {'999':{'head':'a'*40}})
        self.assertEqual([r['source'] for r in rows], ['main', 'Draft PR #999'])
        self.assertEqual(rows[1]['labels'], ['検討中','AI提案','保留'])
        with patch.object(history, 'git', side_effect=sources[:2]) as git:
            rows = history.collect_visions('owner/emergencyalert', 'b'*40, {'pr-999':draft}, {'999':{'head':'c'*40}})
        self.assertEqual(len(rows), 1)
        self.assertEqual(git.call_count, 2)

    def test_inventory_does_not_infer_research_use_from_merge(self):
        state = {
            'cases': {'pr-7': {'title': '調査', 'state': 'merged',
                              'files': [{'path': 'docs/research/example.md'}]}},
            'vision_audit': {'unknown_ids': [{'id': 'VISION-042', 'case': 'pr-7'}]},
        }
        result = history.inventory_search_data(state, 'owner/repo')
        self.assertIsNone(result['resume'])
        self.assertEqual(result['vision_status'], 'unconfirmed')
        self.assertEqual(result['research'][0]['main_status'], '未確認')
        self.assertTrue(result['alignment_candidates'][0]['source'].endswith('/pr-7.md'))

    def test_links_distinguish_research_from_main_implementation(self):
        visions = [{'id':'VISION-001'}, {'id':'VISION-002'}, {'id':'VISION-004'}]
        cases = {
            'pr-13':{'state':'merged','main_status':'mainに祖先あり',
                     'curated':{'vision_links':{'VISION-001':'実装','VISION-002':'研究','VISION-003':'検証'}}},
        }
        audit = history.link_visions(visions, cases)
        self.assertEqual(visions[0]['history'], [{'case':'pr-13','kind':'実装'}])
        self.assertEqual(audit['without_history'], ['VISION-004'])
        self.assertEqual(audit['implementation_unconfirmed'], ['VISION-002','VISION-004'])
        self.assertEqual(audit['unknown_ids'], [{'id':'VISION-003','case':'pr-13'}])


if __name__=='__main__':unittest.main()
