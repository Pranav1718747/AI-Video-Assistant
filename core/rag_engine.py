import os
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough, RunnableLambda
from core.vector_store import build_vector_store, load_vector_store, get_retriever

def get_llm():
    return ChatOpenAI(
        model=os.getenv("OPENROUTER_MODEL", "openrouter/free"),
        api_key=os.getenv("OPENROUTER_API_KEY"),
        base_url="https://openrouter.ai/api/v1",
        temperature=0.3,
    )


def format_docs(docs):
    return "\n\n".join(document.page_content for document in docs)


def build_rag_chain(
    transcript: str,
    persist_directory: str = "vector_db",
    collection_name: str = "meeting_transcript",
):
    vector_store = build_vector_store(
        transcript,
        persist_directory=persist_directory,
        collection_name=collection_name,
    )
    retriever=get_retriever(vector_store,k=4)
    llm=get_llm()

    prompt = ChatPromptTemplate.from_messages(

        [(
            "system",
            """You are an expert meeting assistant. Answer the user's question 
        based ONLY on the meeting transcript context provided below.

        If the answer is not found in the context, say: 
        "I could not find this information in the meeting transcript."

        Always be concise and precise. If quoting someone, mention it clearly.

        Context from meeting transcript:
        {context}""",
        ),
        ("human", "{question}"),
        ]
    )

    rag_chain=(
        {
        "context": retriever | RunnableLambda(format_docs),
        "question": RunnablePassthrough()
        }
        | prompt
        | llm
        | StrOutputParser()
    )
    return rag_chain

def load_rag_chain(
    persist_directory: str = "vector_db",
    collection_name: str = "meeting_transcript",
):
    vector_store = load_vector_store(
        persist_directory=persist_directory,
        collection_name=collection_name,
    )
    retriever=get_retriever(vector_store,k=4)
    llm=get_llm()

    prompt = ChatPromptTemplate.from_messages(

        [(
            "system",
            """You are an expert meeting assistant. Answer the user's question 
        based ONLY on the meeting transcript context provided below.

        If the answer is not found in the context, say: 
        "I could not find this information in the meeting transcript."

        Always be concise and precise. If quoting someone, mention it clearly.

        Context from meeting transcript:
        {context}""",
        ),
        ("human", "{question}"),
        ]
    )

    rag_chain=(
        {
        "context": retriever | RunnableLambda(format_docs),
        "question": RunnablePassthrough()
        }
        | prompt
        | llm
        | StrOutputParser()
    )
    return rag_chain

def ask_question(rag_chain,question:str)-> str:
    return rag_chain.invoke(question)
