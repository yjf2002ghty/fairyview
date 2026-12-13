import * as movelib from "./move.js";

var AllPGNLineCommentMatcher=new RegExp("\\:(.*?)(\r\n|\r|\n)","g");
var AllWhiteSpacePlaceHolderMatcher=new RegExp("\x03","g");
var AllLineSplitterMatcher=new RegExp("\r\n|\r|\n","g");
var MoveNumberMatcher=new RegExp("(^\\d*\\.+)|(^\\d+$)","");
var WhiteSpaceMatcher=new RegExp("[ ]+","");
var LineSplitterReplacer=new RegExp("\\r\\n|\\r","g");
var SymbolLengthSorted=["??","?!","!?","!!","?","!"];

export var ParseSinglePGN=function(PGNString)
{
    if (typeof PGNString!="string")
    {
        throw TypeError();
    }
    let texts=PGNString.replace(LineSplitterReplacer,"\n").split("\n");
    let text="";
    let i=0;
    let header="";
    let index=0;
    let value="";
    let movetext="";
    let headers=new Map();
    for (i=0;i<texts.length;i++)
    {
        text=texts[i].trim();
        if (text=="")
        {
            continue;
        }
        if (text.startsWith("[") && text.endsWith("]"))
        {
            index=text.indexOf(" ");
            if (index<0)
            {
                continue;
            }
            header=text.slice(1,index);
            value=text.slice(index+1,-1).trim();
            if (!value.startsWith("\"") || !value.endsWith("\""))
            {
                continue;
            }
            headers.set(header,value.slice(1,-1));
        }
        else
        {
            movetext=texts.slice(i).join("\n");
            break;
        }
    }
    return {headers: headers, moves: movetext};
}

var GetSymbolFromMove=function(MoveText)
{
    if (typeof MoveText!="string") {
        throw TypeError();
    }
    let i=0;
    for (i=0;i<SymbolLengthSorted.length;i++)
    {
        if (MoveText.endsWith(SymbolLengthSorted[i])) {
            return {move: MoveText.slice(0,-SymbolLengthSorted[i].length), symbol: SymbolLengthSorted[i]};
        }
    }
    return {move: MoveText, symbol: null};
}

var IsBracketEnclosureCorrect = function (Text) {
    if (typeof Text != "string") {
        throw TypeError();
    }
    const brackets = new Map([
        ["(", ")"],
        ["{", "}"],
    ]);
    const open_brackets = [...brackets.keys()];
    const close_brackets = [...brackets.values()];
    let stack = [];
    let i = 0;
    let ch;
    let index = 0;
    for (i = 0; i < Text.length; i++) {
        ch = Text[i];
        if (open_brackets.includes(ch)) {
            stack.push(ch);
        } else if (close_brackets.includes(ch)) {
            index = close_brackets.indexOf(ch);
            if (stack.pop() != open_brackets[index]) {
                return false;
            }
        }
    }
    return stack.length == 0;
}

var PreprocessPGN = function (MovesText) {
    if (typeof MovesText != "string") {
        throw TypeError();
    }
    let i = 0;
    let isinbracket = 0;
    let result = [];
    let linechange_formatted_text = MovesText.replace(
        AllLineSplitterMatcher,
        "\n",
    );
    for (i = 0; i < linechange_formatted_text.length; i++) {
        if (linechange_formatted_text[i] == "\n") {
            if (isinbracket == 0) {
                result.push(" ");
                continue;
            }
        } else if (linechange_formatted_text[i] == " ") {
            if (isinbracket > 0) {
                result.push("\x03");
                continue;
            }
        } else if (linechange_formatted_text[i] == "{") {
            isinbracket++;
            if (isinbracket == 1) {
                result.push(" {");
                continue;
            }
        } else if (linechange_formatted_text[i] == "}") {
            isinbracket--;
            if (isinbracket == 0) {
                result.push("} ");
                continue;
            }
        } else if (linechange_formatted_text[i] == "(") {
            if (isinbracket == 0) {
                result.push(" ( ");
                continue;
            }
        } else if (linechange_formatted_text[i] == ")") {
            if (isinbracket == 0) {
                result.push(" ) ");
                continue;
            }
        }
        result.push(linechange_formatted_text[i]);
    }
    return result.join("");
}

export var ParsePGNMovesToMoveTree=function(MovesText, Variant, IsFischerRandom, InitialFEN, Notation, FFishJSLibrary)
{
    if (typeof MovesText!="string" || typeof Variant!="string" || typeof IsFischerRandom!="boolean" || typeof InitialFEN!="string" || Notation==null || FFishJSLibrary==null) {
        throw TypeError();
    }
    if (!IsBracketEnclosureCorrect(MovesText)) {
        console.error("Error parsing PGN: Bad bracket enclosure.");
        return null;
    }
    const fen=(InitialFEN==""?FFishJSLibrary.startingFen(Variant):InitialFEN);
    if (FFishJSLibrary.validateFen(fen,Variant,IsFischerRandom)<0) {
        console.error("Error parsing PGN: Illegal FEN: "+fen);
        return null;
    }
    const WHITE=0;
    const BLACK=1;
    let fenlist=fen.split(' ');
    let initialmovenumber=parseInt(fenlist[fenlist.length-1]);
    let sidetomove=WHITE;
    if (isNaN(initialmovenumber)) {
        initialmovenumber = 1;
    }
    if (fenlist[1]=="b") {
        sidetomove=BLACK;
    }
    let board=new FFishJSLibrary.Board(Variant,fen,IsFischerRandom);
    let tree=new movelib.MoveTree();
    let i=0;
    let items = PreprocessPGN(MovesText).trim().split(WhiteSpaceMatcher);
    let content="";
    let stack=[];
    let pointer=tree.RootNode;
    let move=null;
    let symbolnum=0;
    let addingvariation=false;
    let textbefore=[];
    let moveandsymbol=null;
    let movestack="";
    let lastmoveindex=0;
    let pointerandmovestack=null;
    tree.SetInitialCondition(initialmovenumber,sidetomove,2);
    for (i=0;i<items.length;i++) {
        content=items[i].replace(MoveNumberMatcher,"");
        if (content=="") {
            continue;
        }
        if (content.startsWith("{") && content.endsWith("}")) {
            if (pointer==tree.RootNode || addingvariation) {
                textbefore.push(content.slice(1,-1).replace(AllWhiteSpacePlaceHolderMatcher," "));
            }
            else {
                pointer.Move.TextAfter+=content.slice(1,-1).replace(AllWhiteSpacePlaceHolderMatcher," ");
            }
        }
        else if (content.startsWith("$")) {
            if (pointer==tree.RootNode) {
                console.warn("A numeric annotation glyph must be added after a move.");
                continue;
            }
            else if (pointer.Move.Symbol!="") {
                console.warn("Symbol already defined for move: ",pointer.Move.Move);
                continue;
            }
            symbolnum=parseInt(content.slice(1));
            if (isNaN(symbolnum)) {
                console.warn("Illegal numeric annotation glyph: "+content);
                continue;
            }
            if (symbolnum<1 || symbolnum>6) {
                console.warn("Not supported numeric annotation glyph: "+content);
                continue;
            }
            pointer.Move.SetSymbol(symbolnum);
        }
        else if (content=="*" || content=="1-0" || content=="0-1" || content=="1/2-1/2") {
            if (i<items.length-1) {
                console.error("Error parsing PGN: Game result can be only added at the end of moves.");
                board.delete();
                return null;
            }
        }
        else if (content=="(") {
            if (pointer==tree.RootNode || addingvariation) {
                console.error("Error parsing PGN: A variation line must be added after a move.");
                board.delete();
                return null;
            }
            stack.push({currentnode: pointer, movestack: movestack});
            addingvariation=true;
        }
        else if (content==")") {
            if (addingvariation) {
                console.error("Error parsing PGN: Cannot add empty variation lines.");
                board.delete();
                return null;
            }
            pointerandmovestack=stack.pop();
            pointer=pointerandmovestack.currentnode;
            movestack=pointerandmovestack.movestack;
            board.setFen(fen);
            board.pushMoves(movestack);
        }
        else {
            if (addingvariation) {
                board.pop();
            }
            moveandsymbol=GetSymbolFromMove(content);
            if (!board.pushSan(moveandsymbol.move,Notation)) {
                console.error("Error parsing PGN: Illegal move: "+moveandsymbol.move);
                board.delete();
                return null;
            }
            movestack=board.moveStack();
            lastmoveindex=movestack.lastIndexOf(" ");
            if (lastmoveindex<0) {
                move=new movelib.Move(movestack,0,0);
            }
            else {
                move=new movelib.Move(movestack.slice(lastmoveindex+1),0,0);
            }
            if (textbefore.length>0) {
                move.TextBefore=textbefore.join(" ");
                textbefore=[];
            }
            if (moveandsymbol.symbol) {
                move.Symbol=moveandsymbol.symbol;
            }
            if (addingvariation) {
                pointer=pointer.ParentNode();
                pointer.AddVariationNode(new movelib.MoveTreeNode(move,pointer,[]));
                addingvariation=false;
                pointer=pointer.NextNodes[pointer.NextNodes.length-1];
            }
            else {
                pointer.AddMainNode(new movelib.MoveTreeNode(move,pointer,[]));
                pointer=pointer.NextMainNode();
            }
        }
    }
    pointer=tree.RootNode;
    while (pointer.NextMainNode()) {
        pointer=pointer.NextMainNode();
        tree.MainLineMove.push(pointer.Move.Move);
    }
    board.delete();
    return tree;
}

export var Free=function()
{
    AllLineSplitterMatcher=null;
    AllPGNLineCommentMatcher=null;
    AllWhiteSpacePlaceHolderMatcher=null;
    MoveNumberMatcher=null;
    WhiteSpaceMatcher=null;
    LineSplitterReplacer=null;
    SymbolLengthSorted=null;
    ParseSinglePGN=null;
    GetSymbolFromMove=null;
    IsBracketEnclosureCorrect=null;
    PreprocessPGN=null;
    ParsePGNMovesToMoveTree=null;
    Free=null;
}
