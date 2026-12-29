"""Runs one cell for the site. Used by the browser worker and by the automatic checks."""

import ast
import json
import sys
import traceback


class CheckFailed(Exception):
    pass


def expect(condition, message):
    """Used by exercise checks: stop with a message that says what is wrong."""
    if not bool(condition):
        raise CheckFailed(message)


def close(value, target, tolerance):
    try:
        return abs(float(value) - target) <= tolerance
    except (TypeError, ValueError):
        return False


class Output:
    def __init__(self, emit):
        self.emit = emit
        self.held = ""

    def write(self, text):
        self.held += text
        if "\n" in self.held:
            self.flush()
        return len(text)

    def flush(self):
        if self.held:
            self.emit("text", self.held)
            self.held = ""


def show(value, emit):
    if value is None:
        return
    if hasattr(value, "to_html") and hasattr(value, "columns"):
        emit("table", value.to_html(border=0, max_rows=30))
    elif hasattr(value, "to_frame") and hasattr(value, "index"):
        emit("table", value.to_frame().to_html(border=0, max_rows=30))
    else:
        emit("text", repr(value) + "\n")


def send_figures(emit):
    if "matplotlib.pyplot" not in sys.modules:
        return
    import base64
    import io

    import matplotlib.pyplot as plt

    for number in plt.get_fignums():
        buffer = io.BytesIO()
        plt.figure(number).savefig(buffer, format="png", dpi=170, bbox_inches="tight")
        emit("image", base64.b64encode(buffer.getvalue()).decode())
    plt.close("all")


def prepare_plots(colours, emit):
    import warnings

    import matplotlib

    # Notes from Matplotlib about its own insides say nothing to a student.
    warnings.filterwarnings("ignore", category=matplotlib.MatplotlibDeprecationWarning)
    matplotlib.use("AGG")
    import matplotlib.pyplot as plt
    from cycler import cycler

    c = json.loads(colours)
    plt.rcdefaults()
    plt.rcParams.update(
        {
            "figure.figsize": (7.2, 3.9),
            "figure.facecolor": c["sheet"],
            "axes.facecolor": c["sheet"],
            "savefig.facecolor": c["sheet"],
            "text.color": c["ink"],
            "axes.labelcolor": c["ink2"],
            "axes.edgecolor": c["ink3"],
            "xtick.color": c["ink3"],
            "ytick.color": c["ink3"],
            "grid.color": c["line"],
            "axes.grid": True,
            "axes.axisbelow": True,
            "axes.spines.top": False,
            "axes.spines.right": False,
            "axes.prop_cycle": cycler(color=[c["drift"], c["random"], c["theory"], c["ink"], c["ink3"]]),
            "axes.titlesize": 11,
            "axes.titleweight": "semibold",
            "legend.frameon": False,
        }
    )
    plt.show = lambda *a, **k: send_figures(emit)


EMPTY = "This function is still empty. Replace the raise line with your own code."
HINTS = [
    (NotImplementedError, EMPTY),
    (IndentationError, "Python uses the spaces at the start of a line to know what belongs together. Check that this line is indented like its neighbours."),
    (SyntaxError, "Python could not read this line. Look for a missing bracket, quote or colon, here or on the line above."),
    (NameError, "Python does not know this name yet. Check the spelling, and that the line that creates it runs first."),
    (ZeroDivisionError, "Something is being divided by zero."),
    (IndexError, "A list or array is being asked for a position it does not have. Positions start at 0."),
    (KeyError, "This key or column is not in the table or dictionary."),
    (AttributeError, "This object has nothing with that name. Check the spelling after the dot."),
    (TypeError, "A function or operator was given the wrong kind of value, or the wrong number of them."),
    (ValueError, "The kind of value is right, but this particular value is not allowed here."),
    (ModuleNotFoundError, "This package is not available on this site. NumPy, SciPy, pandas and Matplotlib are."),
]


def explain(error):
    if isinstance(error, SyntaxError):
        line = error.lineno
    else:
        lines = [f.lineno for f in traceback.extract_tb(error.__traceback__) if f.filename == "<cell>"]
        line = lines[-1] if lines else None
    hint = next((text for kind, text in HINTS if isinstance(error, kind)), "")
    message = error.msg if isinstance(error, SyntaxError) else str(error)
    if "NoneType" in message:
        hint = "None means that there is nothing here. Often a function gave nothing back: does it end with a return line?"
    name = type(error).__name__
    return {"title": f"{name}: {message}" if message else name, "line": line, "hint": hint}


namespace = {"__name__": "__main__"}


def names_made(statements):
    """The names that these lines of a cell create."""
    made = set()
    for line in statements:
        if isinstance(line, (ast.FunctionDef, ast.ClassDef)):
            made.add(line.name)
            continue
        for part in ast.walk(line):
            if isinstance(part, ast.Name) and isinstance(part.ctx, ast.Store):
                made.add(part.id)
            elif isinstance(part, ast.alias):
                made.add((part.asname or part.name).split(".")[0])
    return made


def ready_for_check(lines, check, error):
    """The cell stopped. Had it already made everything of its own that the check looks at?"""
    stops = [f.lineno for f in traceback.extract_tb(error.__traceback__) if f.filename == "<cell>" and f.name == "<module>"]
    if not stops:
        return False
    marks = ast.parse(check)
    used = {p.id for p in ast.walk(marks) if isinstance(p, ast.Name) and isinstance(p.ctx, ast.Load)}
    needed = (used - names_made(marks.body)) & names_made(lines)
    return bool(needed) and needed <= names_made([x for x in lines if x.end_lineno < stops[0]])


def run_cell(code, check, colours, emit):
    """Returns JSON: ok, error, check. Output goes to emit(kind, value) as it is produced."""
    result = {"ok": True, "error": None, "check": None}
    out = Output(emit)
    old = sys.stdout, sys.stderr
    sys.stdout = sys.stderr = out
    lines, stopped = [], None
    try:
        if "matplotlib" in code or "plt." in code:
            prepare_plots(colours, emit)
        tree = ast.parse(code, "<cell>")
        lines = list(tree.body)
        last = tree.body.pop() if tree.body and isinstance(tree.body[-1], ast.Expr) else None
        exec(compile(tree, "<cell>", "exec"), namespace)
        if last is not None:
            show(eval(compile(ast.Expression(last.value), "<cell>", "eval"), namespace), emit)
        out.flush()
        send_figures(emit)
    except BaseException as error:
        result.update(ok=False, error=explain(error))
        stopped = error
    # An exercise often stops in the lines that print its result. The check then still knows best what is missing.
    if check and (result["ok"] or ready_for_check(lines, check, stopped)):
        try:
            exec(compile(check, "<check>", "exec"), {**namespace, "expect": expect, "close": close})
            result["check"] = {"passed": True, "message": ""}
        except CheckFailed as failed:
            result["check"] = {"passed": False, "message": str(failed)}
        except NotImplementedError:
            result["check"] = {"passed": False, "message": EMPTY}
        except Exception as error:
            info = explain(error)
            if info["line"]:
                message = f"Your function stopped with an error on line {info['line']} of your code. {info['title']}. {info['hint']}"
            elif "NoneType" in info["title"]:
                message = "Your function gives nothing back, or a part of its answer is missing. Does it end with a return line?"
            else:
                message = f"Your function gives back something of another kind than the exercise asks for. {info['title']}."
            # An error inside the function already stands below the cell, with its line.
            result["check"] = None if stopped is not None and info["line"] else {"passed": False, "message": message}
        if isinstance(stopped, NotImplementedError) and result["check"] and not result["check"]["passed"]:
            result["error"] = None
        elif stopped is not None and result["check"] and result["check"]["passed"]:
            result["check"] = None
            result["error"]["hint"] = "Your function passes the check, but this cell stops with an error. Look at the lines around the function, or press Reset."
    out.flush()
    sys.stdout, sys.stderr = old
    return json.dumps(result)
