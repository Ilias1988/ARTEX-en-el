package agent

import (
	"strings"
	"testing"
)

func TestForkOutputLanguagePreservesTemplateAndIdentifiers(t *testing.T) {
	t.Setenv("ARTEX_OUTPUT_LANGUAGE", "el")
	got := renderSystem("language-test", "Evidence: {{.Goal}}", PlannerVars{Goal: "tool_name=Read"})
	if !strings.HasPrefix(got, "Evidence: tool_name=Read") || !strings.Contains(got, "in Greek") || !strings.Contains(got, "machine-readable field values") {
		t.Fatal(got)
	}
	t.Setenv("ARTEX_OUTPUT_LANGUAGE", "invalid")
	if got := renderSystem("language-test", "Original", nil); got != "Original" {
		t.Fatal("unsupported language changed the template")
	}
}
