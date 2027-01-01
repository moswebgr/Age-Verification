defmodule AgeVerify.Discord.CommandsTest do
  use ExUnit.Case, async: true

  test "exposes the verification and status slash commands" do
    names = AgeVerify.Discord.Commands.definitions() |> Enum.map(& &1.name)

    assert "verify" in names
    assert "verify_status" in names
  end

  test "verification defaults are documented in the command contract" do
    verify = Enum.find(AgeVerify.Discord.Commands.definitions(), &(&1.name == "verify"))
    [minimum_age] = verify.options

    assert minimum_age.type == 4
    assert minimum_age.required == false
    assert minimum_age.min_value == 1
    assert minimum_age.max_value == 120
  end
end
