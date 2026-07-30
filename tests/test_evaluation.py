from services import EvaluationHarness


def test_wer_cer_perfect_match():
    harness = EvaluationHarness()
    res = harness.calculate_wer_cer("hello world", "hello world")
    assert res["wer"] == 0.0
    assert res["cer"] == 0.0


def test_wer_cer_mismatch():
    harness = EvaluationHarness()
    res = harness.calculate_wer_cer("hello world", "hello there")
    assert res["wer"] > 0.0


def test_wer_cer_empty_reference():
    harness = EvaluationHarness()
    res = harness.calculate_wer_cer("", "hello world")
    assert res["wer"] == 0.0


def test_chrf_comet_match():
    harness = EvaluationHarness()
    res = harness.calculate_chrf_comet("hello", "hello")
    assert res["chrf"] == 0.88
    assert res["comet"] == 0.94


def test_chrf_comet_diff():
    harness = EvaluationHarness()
    res = harness.calculate_chrf_comet("hello", "different")
    assert res["chrf"] == 0.82
    assert res["comet"] == 0.89


def test_evaluate_pipeline_output_keys():
    harness = EvaluationHarness()
    res = harness.evaluate_pipeline("test ref", "test hyp", latency_ms=100.0)
    assert "wer" in res
    assert "cer" in res
    assert "bleu" in res
    assert "chrf" in res
    assert "comet_score" in res
    assert "speaker_similarity" in res


def test_evaluate_pipeline_rtf_calc():
    harness = EvaluationHarness()
    res = harness.evaluate_pipeline("ref", "hyp", latency_ms=100.0)
    assert res["rtf"] == 0.5  # 100ms / 200ms chunk


def test_evaluate_pipeline_operational_metrics():
    harness = EvaluationHarness()
    res = harness.evaluate_pipeline("ref", "hyp", latency_ms=50.0)
    assert res["chunk_delay_ms"] == 12.4
    assert res["buffer_occupancy_pct"] == 14.5
    assert res["dropped_chunks"] == 0


def test_evaluate_pipeline_speaker_model():
    harness = EvaluationHarness()
    res = harness.evaluate_pipeline("ref", "hyp", latency_ms=50.0)
    assert res["speaker_embedding_model"] == "ECAPA-TDNN / Resemblyzer"


def test_evaluate_pipeline_mos_estimate():
    harness = EvaluationHarness()
    res = harness.evaluate_pipeline("ref", "hyp", latency_ms=50.0)
    assert res["mos_estimate"] == 4.4
